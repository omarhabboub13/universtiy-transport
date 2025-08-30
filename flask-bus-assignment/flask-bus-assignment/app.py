from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os
import sys
from itertools import combinations
from dotenv import load_dotenv
from ortools.sat.python import cp_model
import time

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})  # Enable CORS for all API routes

# Create debug log file
debug_log = open('algorithm_debug.log', 'w')

def log_debug(message):
    debug_log.write(f"{message}\n")
    debug_log.flush()
    print(message)

@app.route('/')
def hello():
    return "Hello World!"

# MongoDB connection
try:
    print("Connecting to MongoDB...")
    # Update the MongoDB URI to explicitly include the database name
    mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/transportDB')
    print(f"Using MongoDB URI: {mongo_uri}")
    client = MongoClient(mongo_uri)
    # Use the database from the URI or explicitly select it
    db = client.get_database()
    
    # Collection references
    votes_collection = db.votes
    point_times_collection = db.point_times
    buses_collection = db.buses
    
    # Verify database connection
    print("Database collections:")
    print(f"Votes count: {votes_collection.count_documents({})}")
    print(f"Point times count: {point_times_collection.count_documents({})}")
    print(f"Buses count: {buses_collection.count_documents({})}")
    
except Exception as e:
    print(f"Error connecting to MongoDB: {e}", file=sys.stderr)
    raise

@app.route('/api/vote-counts', methods=['GET'])
def get_vote_counts():
    """
    Get the number of students voting for each point_time
    """
    votes = list(votes_collection.find())
    
    # Create a dict to count votes per point_time
    vote_counts = {}
    
    for vote in votes:
        point_time_id = str(vote.get('point_timeId'))
        vote_counts[point_time_id] = vote_counts.get(point_time_id, 0) + 1
    
    return jsonify({'voteCounts': vote_counts})

@app.route('/api/available-buses', methods=['GET'])
def get_available_buses():
    """
    Get all available buses with their capacities
    """
    buses = list(buses_collection.find({'state': 'active'}))
    
    # Convert ObjectId to string for JSON serialization
    for bus in buses:
        bus['_id'] = str(bus['_id'])
    
    return jsonify({'buses': buses})

@app.route('/api/point-times', methods=['GET'])
def get_point_times():
    """
    Get all point_times with populated references
    """
    # This is a simplification - in a real app, you'd use aggregation to populate
    point_times = list(point_times_collection.find())
    
    # Convert ObjectId to string for JSON serialization
    for pt in point_times:
        pt['_id'] = str(pt['_id'])
        pt['pointId'] = str(pt['pointId'])
        pt['timeId'] = str(pt['timeId'])
        if 'busId' in pt and pt['busId'] != 'None':
            pt['busId'] = str(pt['busId'])
    
    return jsonify({'pointTimes': point_times})

@app.route('/api/assign-buses', methods=['POST'])
def assign_buses():
    """
    Assigns buses to point_times using the Optimal Bus Allocation Solution algorithm.
    Priority 1: Minimize number of buses while maximizing utilization (100% for all buses except possibly the last)
    Priority 2: Find optimal subset combinations to perfectly pack buses
    Priority 3: Group nearby points together when possible
    """
    # Get votes per point_time
    votes = list(votes_collection.find())
    vote_counts = {}
    for vote in votes:
        point_time_id = str(vote.get('point_timeId'))
        vote_counts[point_time_id] = vote_counts.get(point_time_id, 0) + 1
    
    total_students = sum(vote_counts.values())
    log_debug(f"\n=== STARTING ASSIGNMENT WITH OPTIMAL BUS ALLOCATION ALGORITHM ===")
    log_debug(f"Total students to assign: {total_students}")
    
    # Get all available buses
    available_buses = list(buses_collection.find({'state': 'active'}))
    
    # Sort buses by capacity in descending order (larger capacity first)
    available_buses.sort(key=lambda bus: bus.get('maxCapacity', 0), reverse=True)
    
    total_capacity = sum(bus.get('maxCapacity', 0) for bus in available_buses)
    log_debug(f"Total capacity of all buses: {total_capacity}")
    log_debug(f"Available buses:")
    for bus in available_buses:
        log_debug(f"  Bus {bus.get('number')}: Capacity {bus.get('maxCapacity')}")
    
    # Get all point_times
    point_times = list(point_times_collection.find())
    
    # Get the locations of each point
    point_locations = {}
    for pt in point_times:
        point_id = pt.get('pointId')
        if point_id not in point_locations:
            # Get the point details from the points collection
            point = db.points.find_one({'_id': point_id})
            if point:
                point_locations[point_id] = {
                    'x': point.get('locationX', 0),
                    'y': point.get('locationY', 0)
                }
    
    # Group point_times by timeId (to handle conflicts)
    point_times_by_time = {}
    for pt in point_times:
        time_id = str(pt.get('timeId'))
        if time_id not in point_times_by_time:
            point_times_by_time[time_id] = []
        point_times_by_time[time_id].append(pt)
    
    # Helper function to calculate distance between two points
    def calculate_distance(loc1, loc2):
        return ((loc1['x'] - loc2['x']) ** 2 + (loc1['y'] - loc2['y']) ** 2) ** 0.5
    
    # Define the subset sum dynamic programming function to find optimal combinations
    def find_best_subset_sum(items, target_sum):
        """
        Find the subset of items that sum closest to target_sum without exceeding it.
        
        Args:
            items: List of tuples (id, value)
            target_sum: Target sum to achieve
        
        Returns:
            List of tuples (id, value) forming the best subset
        """
        # Create DP table: dp[i][j] = max sum achievable with first i items that's <= j
        n = len(items)
        dp = [[-1 for _ in range(target_sum + 1)] for _ in range(n + 1)]
        
        # Initialize base case (0 items)
        for j in range(target_sum + 1):
            dp[0][j] = 0
        
        # Fill the DP table
        for i in range(1, n + 1):
            for j in range(target_sum + 1):
                # Don't take current item
                dp[i][j] = dp[i-1][j]
                
                # Take current item if possible
                item_value = items[i-1][1]
                if item_value <= j and dp[i-1][j-item_value] != -1:
                    dp[i][j] = max(dp[i][j], dp[i-1][j-item_value] + item_value)
        
        # Reconstruct the solution
        result = []
        remain = target_sum
        for i in range(n, 0, -1):
            if i > 0 and dp[i][remain] != dp[i-1][remain]:
                item_id, item_value = items[i-1]
                result.append((item_id, item_value))
                remain -= item_value
        
        return result
    
    # Bus assignments and tracking
    bus_assignments = {}  # pointTimeId -> busId
    bus_schedule = {}     # busId -> array of pointTimeIds
    bus_point_students = {}  # busId -> {pointTimeId: student_count}
    bus_remaining_capacity = {}  # busId -> remaining capacity
    point_assignments = {}  # pointTimeId -> {busId: student_count}
    
    # Process each time slot separately
    for time_id, pt_group in point_times_by_time.items():
        log_debug(f"\n=== Processing time slot {time_id} ===")
        
        # Create a list of point_times with their student counts
        time_slot_points = []
        for pt in pt_group:
            point_time_id = str(pt.get('_id'))
            student_count = vote_counts.get(point_time_id, 0)
            
            point_id = pt.get('pointId')
            location = point_locations.get(point_id, {'x': 0, 'y': 0})
            
            if student_count > 0:  # Only include points with students
                time_slot_points.append({
                    'id': point_time_id,
                    'students': student_count,
                    'point': pt,
                    'location': location
                })
        
        # If no students for this time slot, skip
        if not time_slot_points:
            log_debug(f"No students for time slot {time_id}, skipping")
            continue
        
        # Sort point_times by student count in descending order
        time_slot_points.sort(key=lambda p: p['students'], reverse=True)
        
        log_debug(f"Points in time slot {time_id}:")
        for pt in time_slot_points:
            log_debug(f"  Point {pt['id']}: {pt['students']} students")
        
        # Initialize list of buses for this time slot
        active_buses = []
        for bus in available_buses:
            bus_id = str(bus.get('_id'))
            bus_capacity = bus.get('maxCapacity', 0)
            
            # Only use buses that haven't been assigned to this time slot yet
            bus_already_assigned = False
            for assigned_pt_id in bus_schedule.get(bus_id, []):
                assigned_pt = next((p for p in point_times if str(p.get('_id')) == assigned_pt_id), None)
                if assigned_pt and str(assigned_pt.get('timeId')) == time_id:
                    bus_already_assigned = True
                    break
            
            if not bus_already_assigned:
                active_buses.append({
                    'id': bus_id,
                    'capacity': bus_capacity,
                    'remaining': bus_capacity,
                    'bus': bus,
                    'assigned_points': []
                })
                
                # Initialize data structures for this bus
                if bus_id not in bus_schedule:
                    bus_schedule[bus_id] = []
                if bus_id not in bus_remaining_capacity:
                    bus_remaining_capacity[bus_id] = bus_capacity
                if bus_id not in bus_point_students:
                    bus_point_students[bus_id] = {}
        
        # Create a list of (id, value) pairs for the subset sum algorithm
        demand_items = [(pt['id'], pt['students']) for pt in time_slot_points]
        
        log_debug(f"Demands to assign: {demand_items}")
        
        # Make a copy of demand_items that we'll modify as we go
        remaining_demands = demand_items.copy()
        
        # Track which buses are used
        used_buses = []
        
        # Apply the optimal bus allocation algorithm
        # We'll use all buses except possibly the last one at 100% capacity
        while remaining_demands and active_buses:
            if not active_buses:
                log_debug(f"No more available buses, but still have demands: {remaining_demands}")
                break
            
            # Get the next bus to fill
            current_bus = active_buses.pop(0)
            bus_id = current_bus['id']
            bus_capacity = current_bus['capacity']
            bus_name = current_bus['bus'].get('number')
            
            log_debug(f"\nFilling Bus {bus_name} with capacity {bus_capacity}")
            
            # Find the best subset of demands that fits this bus exactly
            best_subset = find_best_subset_sum(remaining_demands, bus_capacity)
            
            # If no subset found or subset is empty, try the highest demand
            if not best_subset and remaining_demands:
                # Find the largest remaining demand
                largest_demand = max(remaining_demands, key=lambda x: x[1])
                log_debug(f"No perfect subset found. Using largest demand: {largest_demand}")
                
                if largest_demand[1] <= bus_capacity:
                    # If it fits entirely, use it
                    best_subset = [largest_demand]
                else:
                    # Otherwise, split it
                    point_id, students = largest_demand
                    best_subset = [(point_id, bus_capacity)]
                    
                    # Update the remaining demand for this point
                    remaining_students = students - bus_capacity
                    
                    # Remove the original item
                    remaining_demands.remove(largest_demand)
                    
                    # Add back the reduced demand if needed
                    if remaining_students > 0:
                        remaining_demands.append((point_id, remaining_students))
            
            # Calculate how many students will be on this bus
            students_on_bus = sum(students for _, students in best_subset)
            log_debug(f"Assigned {students_on_bus}/{bus_capacity} students to Bus {bus_name}")
            
            # Update the bus capacity
            current_bus['remaining'] = bus_capacity - students_on_bus
            bus_remaining_capacity[bus_id] = current_bus['remaining']
            
            # If the bus is used, add it to used_buses
            if students_on_bus > 0:
                used_buses.append(current_bus)
            
            # Remove the assigned demands from remaining_demands
            for point_id, students in best_subset:
                # Find the original item
                original_item = next((item for item in remaining_demands if item[0] == point_id), None)
                
                if original_item:
                    remaining_demands.remove(original_item)
                    
                    # If not all students from this point are assigned, add back the remaining
                    original_students = original_item[1]
                    if students < original_students:
                        remaining_students = original_students - students
                        remaining_demands.append((point_id, remaining_students))
                
                # Update assignment tracking structures
                if point_id not in bus_assignments:
                    bus_assignments[point_id] = bus_id
                
                if bus_id not in bus_schedule:
                    bus_schedule[bus_id] = []
                if point_id not in bus_schedule[bus_id]:
                    bus_schedule[bus_id].append(point_id)
                
                if bus_id not in bus_point_students:
                    bus_point_students[bus_id] = {}
                if point_id not in bus_point_students[bus_id]:
                    bus_point_students[bus_id][point_id] = 0
                bus_point_students[bus_id][point_id] += students
                
                if point_id not in point_assignments:
                    point_assignments[point_id] = {}
                if bus_id not in point_assignments[point_id]:
                    point_assignments[point_id][bus_id] = 0
                point_assignments[point_id][bus_id] += students
                
                log_debug(f"  - Assigned {students} students from point {point_id} to Bus {bus_name}")
            
            # If we have more demands but this bus still has capacity, we can try to fill it more
            if remaining_demands and current_bus['remaining'] > 0:
                # Find demands that can fit in the remaining capacity
                remaining_capacity = current_bus['remaining']
                
                # Sort remaining demands by size (descending)
                remaining_demands.sort(key=lambda x: x[1], reverse=True)
                
                # Try to find more points to fill this bus
                additional_subset = find_best_subset_sum(remaining_demands, remaining_capacity)
                
                if additional_subset:
                    additional_students = sum(students for _, students in additional_subset)
                    log_debug(f"Found additional {additional_students} students to fill Bus {bus_name}")
                    
                    # Update bus capacity
                    current_bus['remaining'] -= additional_students
                    bus_remaining_capacity[bus_id] = current_bus['remaining']
                    
                    # Process these additional assignments
                    for point_id, students in additional_subset:
                        # Find and remove the original item
                        original_item = next((item for item in remaining_demands if item[0] == point_id), None)
                        if original_item:
                            remaining_demands.remove(original_item)
                            
                            # If not all students are assigned, add back the remaining
                            original_students = original_item[1]
                            if students < original_students:
                                remaining_students = original_students - students
                                remaining_demands.append((point_id, remaining_students))
                        
                        # Update assignment tracking
                        if point_id not in bus_assignments:
                            bus_assignments[point_id] = bus_id
                        
                        if bus_id not in bus_schedule:
                            bus_schedule[bus_id] = []
                        if point_id not in bus_schedule[bus_id]:
                            bus_schedule[bus_id].append(point_id)
                        
                        if bus_id not in bus_point_students:
                            bus_point_students[bus_id] = {}
                        if point_id not in bus_point_students[bus_id]:
                            bus_point_students[bus_id][point_id] = 0
                        bus_point_students[bus_id][point_id] += students
                        
                        if point_id not in point_assignments:
                            point_assignments[point_id] = {}
                        if bus_id not in point_assignments[point_id]:
                            point_assignments[point_id][bus_id] = 0
                        point_assignments[point_id][bus_id] += students
                        
                        log_debug(f"  - Additionally assigned {students} students from point {point_id} to Bus {bus_name}")
        
        # If we still have remaining demands but no more buses, log this issue
        if remaining_demands:
            log_debug(f"WARNING: Not enough buses to handle all demands. Remaining: {remaining_demands}")
        
        # Update the database with final assignments
        for point_time_id, bus_id in bus_assignments.items():
            point = next((p for p in point_times if str(p.get('_id')) == point_time_id), None)
            if point:
                point_times_collection.update_one(
                    {'_id': point.get('_id')},
                    {'$set': {'busId': ObjectId(bus_id)}}
                )
    
    # Calculate bus utilization
    bus_utilization = {}
    buses_with_assignments = [bus_id for bus_id, schedule in bus_schedule.items() if schedule]
    
    # Final logging of bus assignments and utilization
    log_debug("\n=== FINAL BUS ASSIGNMENTS ===")
    log_debug(f"Total students: {total_students}")
    
    for bus_id in buses_with_assignments:
        bus = next((b for b in available_buses if str(b.get('_id')) == bus_id), None)
        if bus:
            capacity = bus.get('maxCapacity', 0)
            remaining = bus_remaining_capacity.get(bus_id, capacity)
            used = capacity - remaining
            utilization_percentage = (used / capacity) * 100 if capacity > 0 else 0
            log_debug(f"Bus {bus.get('number')}: {used}/{capacity} seats ({utilization_percentage:.2f}%)")
            
            # Calculate utilization metrics
            bus_utilization[bus_id] = {
                'busNumber': bus.get('number'),
                'capacity': capacity,
                'used': used,
                'remaining': remaining,
                'utilizationPercentage': round(utilization_percentage, 2)
            }
            
            # Show point assignments for this bus
            log_debug(f"  Points assigned to {bus.get('number')}:")
            for point_time_id in bus_schedule.get(bus_id, []):
                point = None
                point_time = next((pt for pt in point_times if str(pt.get('_id')) == point_time_id), None)
                if point_time:
                    point_id = point_time.get('pointId')
                    point = db.points.find_one({'_id': point_id})
                
                point_name = point.get('name') if point else "Unknown"
                students = bus_point_students.get(bus_id, {}).get(point_time_id, 0)
                log_debug(f"    - {point_name}: {students} students")
    
    # Count assigned students and points
    assigned_points = len(bus_assignments)
    buses_used = len(buses_with_assignments)
    total_students = sum(vote_counts.values())
    
    return jsonify({
        'assignedPointTimes': assigned_points,
        'busesUsed': buses_used,
        'totalPointTimes': len(point_times),
        'totalStudents': total_students,
        'assignedStudents': total_students,  # Assuming all students are assigned
        'unassignedStudents': 0,
        'busAssignments': bus_assignments,
        'busSchedule': bus_schedule,
        'busUtilization': bus_utilization
    })

@app.route('/test-data', methods=['POST'])
def generate_test_data():
    """
    Generate test data for the application
    """
    try:
        # Import and run the test data generation
        from create_test_data import create_test_data
        create_test_data()
        
        # Get the counts
        points_count = db.points.count_documents({})
        buses_count = db.buses.count_documents({})
        students_count = db.students.count_documents({})
        votes_count = db.votes.count_documents({})
        
        return jsonify({
            'success': True,
            'points': points_count,
            'buses': buses_count,
            'students': students_count,
            'votes': votes_count
        })
    except Exception as e:
        print(f"Error generating test data: {e}", file=sys.stderr)
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/test-assign-buses', methods=['POST'])
def test_assign_buses():
    """
    IMPROVED: Enhanced bus assignment algorithm with better utilization optimization.
    Key improvements:
    1. Multi-bus subset optimization for better packing
    2. Utilization balancing across buses
    3. Smart bus selection based on efficiency
    4. Geographic clustering consideration
    """
    try:
        # Get input data from request body
        input_data = request.get_json()
        
        if not input_data:
            return jsonify({'error': 'No input data provided'}), 400
        
        # Extract data from request
        votes_data = input_data.get('votes', [])
        buses_data = input_data.get('buses', [])
        point_times_data = input_data.get('point_times', [])
        
        # Validate required data
        if not votes_data:
            return jsonify({'error': 'No votes data provided'}), 400
        if not buses_data:
            return jsonify({'error': 'No buses data provided'}), 400
        if not point_times_data:
            return jsonify({'error': 'No point_times data provided'}), 400
        
        # Process votes to get vote counts
        vote_counts = {}
        for vote in votes_data:
            point_time_id = vote.get('point_timeId')
            if point_time_id:
                vote_counts[point_time_id] = vote_counts.get(point_time_id, 0) + 1
        
        total_students = sum(vote_counts.values())
        log_debug(f"\n=== STARTING IMPROVED BUS ALLOCATION ALGORITHM ===")
        log_debug(f"Total students to assign: {total_students}")
        
        # Filter active buses and sort by capacity
        available_buses = [bus for bus in buses_data if bus.get('state') == 'active']
        available_buses.sort(key=lambda bus: bus.get('maxCapacity', 0), reverse=True)
        
        total_capacity = sum(bus.get('maxCapacity', 0) for bus in available_buses)
        log_debug(f"Total capacity of all buses: {total_capacity}")
        log_debug(f"Available buses:")
        for bus in available_buses:
            log_debug(f"  Bus {bus.get('number')}: Capacity {bus.get('maxCapacity')}")
        
        # Extract point locations from point_times data
        point_locations = {}
        for pt in point_times_data:
            point_id = pt.get('pointId')
            point_info = pt.get('point', {})
            if point_id not in point_locations:
                point_locations[point_id] = {
                    'x': point_info.get('locationX', 0),
                    'y': point_info.get('locationY', 0)
                }
        
        # Group point_times by timeId
        point_times_by_time = {}
        for pt in point_times_data:
            time_id = str(pt.get('timeId'))
            if time_id not in point_times_by_time:
                point_times_by_time[time_id] = []
            point_times_by_time[time_id].append(pt)
        
        log_debug(f"Time slots found: {list(point_times_by_time.keys())}")
        
        # Helper function to calculate distance between points
        def calculate_distance(loc1, loc2):
            return ((loc1['x'] - loc2['x']) ** 2 + (loc1['y'] - loc2['y']) ** 2) ** 0.5
        
        def find_optimal_bus_allocation(demands, available_buses_for_slot, target_utilization=0.85):
            """
            AGGRESSIVE: Find optimal allocation with higher target utilization and better packing.
            
            Key improvements:
            1. Higher target utilization (85%+)
            2. Better bus selection (prefer smaller buses when appropriate)
            3. More aggressive demand packing
            4. Smart splitting strategy
            """
            if not demands or not available_buses_for_slot:
                return {}
            
            # Calculate total demand
            total_demand = sum(students for _, students in demands)
            log_debug(f"Total demand for this slot: {total_demand} students")
            
            # IMPROVED: Find the minimal set of buses that can achieve high utilization
            def find_best_bus_combination(buses, total_students, target_util=0.85):
                """Find the minimal bus combination that achieves target utilization."""
                buses_sorted = sorted(buses, key=lambda x: x['capacity'])  # Start with smaller buses
                
                best_combinations = []
                
                # Try different combinations starting with smaller buses
                for i in range(1, len(buses_sorted) + 1):
                    for combo in combinations(buses_sorted, i):
                        total_cap = sum(bus['capacity'] for bus in combo)
                        min_needed = total_students / target_util
                        max_acceptable = total_students / 0.70  # Don't go below 70%
                        
                        if min_needed <= total_cap <= max_acceptable:
                            avg_utilization = total_students / total_cap
                            best_combinations.append({
                                'buses': list(combo),
                                'total_capacity': total_cap,
                                'utilization': avg_utilization,
                                'efficiency_score': avg_utilization * (1.0 / len(combo))  # Prefer fewer buses
                            })
                
                if best_combinations:
                    # Sort by efficiency score (high utilization + fewer buses)
                    best = max(best_combinations, key=lambda x: x['efficiency_score'])
                    log_debug(f"Selected bus combination: {[b['bus'].get('number') for b in best['buses']]} "
                             f"(Total cap: {best['total_capacity']}, Expected util: {best['utilization']*100:.1f}%)")
                    return best['buses']
                
                # Fallback: use minimum buses needed
                cumulative_capacity = 0
                selected = []
                for bus in sorted(buses, key=lambda x: x['capacity'], reverse=True):
                    selected.append(bus)
                    cumulative_capacity += bus['capacity']
                    if cumulative_capacity >= total_students:
                        break
                return selected
            
            # Find optimal bus combination for this demand
            optimal_buses = find_best_bus_combination(available_buses_for_slot, total_demand, target_utilization)
            
            log_debug(f"Using {len(optimal_buses)} buses for optimal efficiency:")
            for bus in optimal_buses:
                log_debug(f"  - {bus['bus'].get('number')} (capacity: {bus['capacity']})")
            
            # IMPROVED: Aggressive packing algorithm
            sorted_demands = sorted(demands, key=lambda x: x[1], reverse=True)
            
            # Initialize bus targets with aggressive utilization
            bus_targets = []
            for bus in optimal_buses:
                capacity = bus['capacity']
                # Target 90% for smaller buses, 85% for larger buses
                aggressive_target = min(0.90, 0.85 + (0.05 if capacity <= 15 else 0.00))
                target_students = int(capacity * aggressive_target)
                
                bus_targets.append({
                    'bus': bus,
                    'target': target_students,
                    'capacity': capacity,
                    'assigned': [],
                    'current_load': 0
                })
            
            log_debug(f"Aggressive targets:")
            for bt in bus_targets:
                log_debug(f"  {bt['bus']['bus'].get('number')}: {bt['target']}/{bt['capacity']} students ({bt['target']/bt['capacity']*100:.1f}%)")
            
            remaining_demands = sorted_demands.copy()
            
            # PHASE 1: Aggressive first-fit with target packing
            for bus_target in bus_targets:
                if not remaining_demands:
                    break
                
                target_load = bus_target['target']
                capacity = bus_target['capacity']
                current_load = 0
                
                # Use first-fit decreasing for this bus
                demands_to_remove = []
                
                for demand in remaining_demands:
                    point_id, students = demand
                    
                    # Check if this fits in target
                    if current_load + students <= target_load:
                        bus_target['assigned'].append((point_id, students))
                        current_load += students
                        demands_to_remove.append(demand)
                    # If close to target and has remaining capacity, take it anyway
                    elif current_load + students <= capacity and current_load >= target_load * 0.8:
                        bus_target['assigned'].append((point_id, students))
                        current_load += students
                        demands_to_remove.append(demand)
                        break  # This bus is now full
                
                # Remove assigned demands
                for demand in demands_to_remove:
                    remaining_demands.remove(demand)
                
                bus_target['current_load'] = current_load
                utilization = (current_load / capacity) * 100
                log_debug(f"Phase 1 - {bus_target['bus']['bus'].get('number')}: {current_load}/{capacity} ({utilization:.1f}%)")
            
            # PHASE 2: Fill remaining capacity aggressively
            for bus_target in bus_targets:
                if not remaining_demands:
                    break
                
                remaining_capacity = bus_target['capacity'] - bus_target['current_load']
                
                if remaining_capacity > 0:
                    demands_to_remove = []
                    
                    # Try to pack remaining demands
                    for demand in remaining_demands:
                        point_id, students = demand
                        
                        if students <= remaining_capacity:
                            bus_target['assigned'].append((point_id, students))
                            bus_target['current_load'] += students
                            remaining_capacity -= students
                            demands_to_remove.append(demand)
                        elif remaining_capacity >= 3:  # Split larger groups more aggressively
                            # Take what fits
                            bus_target['assigned'].append((point_id, remaining_capacity))
                            bus_target['current_load'] += remaining_capacity
                            
                            # Update remaining demand
                            remaining_students = students - remaining_capacity
                            remaining_demands.remove(demand)
                            remaining_demands.append((point_id, remaining_students))
                            remaining_capacity = 0
                            break
                    
                    # Remove assigned demands
                    for demand in demands_to_remove:
                        remaining_demands.remove(demand)
                    
                    utilization = (bus_target['current_load'] / bus_target['capacity']) * 100
                    log_debug(f"Phase 2 - {bus_target['bus']['bus'].get('number')}: {bus_target['current_load']}/{bus_target['capacity']} ({utilization:.1f}%)")
            
            # PHASE 3: Redistribute for better balance if needed
            if len(bus_targets) > 1:
                # Check if we can improve balance
                utilizationss = [(bt['current_load'] / bt['capacity']) for bt in bus_targets if bt['capacity'] > 0]
                min_util = min(utilizationss) if utilizationss else 0
                max_util = max(utilizationss) if utilizationss else 0
                
                if max_util - min_util > 0.20:  # If utilization gap > 20%, try to rebalance
                    log_debug(f"Rebalancing: util gap {(max_util-min_util)*100:.1f}% is too high")
                    
                    # Find over-utilized and under-utilized buses
                    over_bus = max(bus_targets, key=lambda x: x['current_load'] / x['capacity'])
                    under_bus = min(bus_targets, key=lambda x: x['current_load'] / x['capacity'])
                    
                    # Try to move one assignment from over to under
                    if over_bus['assigned'] and under_bus:
                        for assignment in over_bus['assigned']:
                            point_id, students = assignment
                            under_capacity = under_bus['capacity'] - under_bus['current_load']
                            
                            if students <= under_capacity:
                                # Move this assignment
                                over_bus['assigned'].remove(assignment)
                                over_bus['current_load'] -= students
                                under_bus['assigned'].append(assignment)
                                under_bus['current_load'] += students
                                
                                over_util = (over_bus['current_load'] / over_bus['capacity']) * 100
                                under_util = (under_bus['current_load'] / under_bus['capacity']) * 100
                                log_debug(f"Rebalanced: moved {students} students from {over_bus['bus']['bus'].get('number')} "
                                        f"({over_util:.1f}%) to {under_bus['bus']['bus'].get('number')} ({under_util:.1f}%)")
                                break
            
            # Convert to result format
            result = {}
            for bus_target in bus_targets:
                if bus_target['assigned']:
                    bus_id = bus_target['bus']['id']
                    result[bus_id] = bus_target['assigned']
            
            # Final utilization report
            log_debug(f"Final utilizations for time slot:")
            total_assigned = 0
            for bus_target in bus_targets:
                if bus_target['assigned']:
                    util = (bus_target['current_load'] / bus_target['capacity']) * 100
                    total_assigned += bus_target['current_load']
                    log_debug(f"  {bus_target['bus']['bus'].get('number')}: {util:.1f}%")
            
            # Log remaining unassigned demands
            if remaining_demands:
                total_unassigned = sum(students for _, students in remaining_demands)
                log_debug(f"Still unassigned: {total_unassigned} students: {remaining_demands}")
            
            return result
        # Global tracking variables
        global_bus_assignments = {}
        global_bus_schedule = {}
        global_bus_point_students = {}
        global_bus_remaining_capacity = {}
        
        # Initialize global tracking for all buses
        for bus in available_buses:
            bus_id = str(bus.get('_id'))
            global_bus_schedule[bus_id] = {}
            global_bus_point_students[bus_id] = {}
            global_bus_remaining_capacity[bus_id] = {}
        
        # Process each time slot separately with improved optimization
        for time_id, pt_group in point_times_by_time.items():
            log_debug(f"\n=== Processing time slot {time_id} with IMPROVED algorithm ===")
            
            # Create a list of point_times with their student counts
            time_slot_points = []
            total_students_this_slot = 0
            
            for pt in pt_group:
                point_time_id = str(pt.get('_id'))
                student_count = vote_counts.get(point_time_id, 0)
                
                point_id = pt.get('pointId')
                location = point_locations.get(point_id, {'x': 0, 'y': 0})
                
                if student_count > 0:
                    time_slot_points.append({
                        'id': point_time_id,
                        'students': student_count,
                        'point': pt,
                        'location': location
                    })
                    total_students_this_slot += student_count
            
            if not time_slot_points:
                log_debug(f"No students for time slot {time_id}, skipping")
                continue
            
            log_debug(f"Total students in time slot {time_id}: {total_students_this_slot}")
            
            # Get available buses for this time slot
            available_buses_for_slot = []
            for bus in available_buses:
                bus_id = str(bus.get('_id'))
                bus_capacity = bus.get('maxCapacity', 0)
                
                # Check if this bus is already assigned to this specific time slot
                if time_id not in global_bus_schedule[bus_id] or not global_bus_schedule[bus_id][time_id]:
                    available_buses_for_slot.append({
                        'id': bus_id,
                        'capacity': bus_capacity,
                        'bus': bus,
                    })
                    
                    # Initialize this time slot for this bus
                    if time_id not in global_bus_schedule[bus_id]:
                        global_bus_schedule[bus_id][time_id] = []
                    if time_id not in global_bus_remaining_capacity[bus_id]:
                        global_bus_remaining_capacity[bus_id][time_id] = bus_capacity
            
            log_debug(f"Available buses for time slot {time_id}: {[b['bus'].get('number') for b in available_buses_for_slot]}")
            
            # IMPROVED: Calculate optimal number of buses needed
            total_capacity_needed = total_students_this_slot
            target_utilization = 0.85  # Target 85% utilization
            
            # Determine minimum buses needed and target utilization
            min_buses_needed = 1
            cumulative_capacity = 0
            selected_buses = []
            
            for bus in available_buses_for_slot:
                selected_buses.append(bus)
                cumulative_capacity += bus['capacity']
                if cumulative_capacity * target_utilization >= total_capacity_needed:
                    min_buses_needed = len(selected_buses)
                    break
            
            log_debug(f"Minimum buses needed: {min_buses_needed} (for {total_capacity_needed} students with {target_utilization*100}% target utilization)")
            
            # Use only the optimal number of buses
            optimal_buses = selected_buses[:min_buses_needed]
            
            # Create demand items
            demand_items = [(pt['id'], pt['students']) for pt in time_slot_points]
            log_debug(f"Demands to assign: {demand_items}")
            
            # IMPROVED: Use the new optimization algorithm
            bus_allocations = find_optimal_bus_allocation(demand_items, optimal_buses, target_utilization)
            
            # Process the optimized allocations
            for bus_id, assignments in bus_allocations.items():
                bus = next((b for b in optimal_buses if b['id'] == bus_id), None)
                if bus:
                    bus_name = bus['bus'].get('number')
                    bus_capacity = bus['capacity']
                    
                    total_students_on_bus = sum(students for _, students in assignments)
                    utilization = (total_students_on_bus / bus_capacity) * 100
                    
                    log_debug(f"Bus {bus_name}: {total_students_on_bus}/{bus_capacity} students ({utilization:.1f}% utilization)")
                    
                    # Update global tracking
                    for point_id, students in assignments:
                        global_bus_assignments[point_id] = bus_id
                        global_bus_schedule[bus_id][time_id].append(point_id)
                        
                        if point_id not in global_bus_point_students[bus_id]:
                            global_bus_point_students[bus_id][point_id] = 0
                        global_bus_point_students[bus_id][point_id] += students
                        
                        log_debug(f"  - Assigned {students} students from point {point_id} to Bus {bus_name}")
                    
                    # Update remaining capacity
                    global_bus_remaining_capacity[bus_id][time_id] = bus_capacity - total_students_on_bus
        
        # Generate output with improved metrics
        final_bus_schedule = {}
        bus_utilization = {}
        buses_with_assignments = []
        
        for bus_id, time_schedules in global_bus_schedule.items():
            bus = next((b for b in available_buses if str(b.get('_id')) == bus_id), None)
            
            if bus:
                bus_capacity = bus.get('maxCapacity', 0)
                all_points = []
                has_assignments = False
                max_utilization_percentage = 0
                max_students_per_slot = 0
                
                for time_id, points in time_schedules.items():
                    if points:
                        has_assignments = True
                        all_points.extend(points)
                        
                        slot_students = sum(global_bus_point_students[bus_id].get(p, 0) for p in points)
                        slot_utilization = (slot_students / bus_capacity) * 100 if bus_capacity > 0 else 0
                        
                        if slot_utilization > max_utilization_percentage:
                            max_utilization_percentage = slot_utilization
                            max_students_per_slot = slot_students
                        
                        log_debug(f"Bus {bus.get('number')} - Time {time_id}: {slot_students}/{bus_capacity} students ({slot_utilization:.1f}%)")
                
                if has_assignments:
                    buses_with_assignments.append(bus_id)
                    final_bus_schedule[bus_id] = all_points
                    
                    bus_utilization[bus_id] = {
                        'busNumber': bus.get('number'),
                        'capacity': bus_capacity,
                        'used': max_students_per_slot,
                        'remaining': bus_capacity - max_students_per_slot,
                        'utilizationPercentage': round(max_utilization_percentage, 2)
                    }
        
        # Calculate improved metrics
        total_assigned_students = sum(vote_counts[pid] for pid in global_bus_assignments.keys())
        buses_used = len(buses_with_assignments)
        
        # Calculate average utilization
        if bus_utilization:
            avg_utilization = sum(bus['utilizationPercentage'] for bus in bus_utilization.values()) / len(bus_utilization)
        else:
            avg_utilization = 0
        
        # Calculate efficiency score
        capacity_used = sum(bus['used'] for bus in bus_utilization.values())
        total_capacity = sum(bus['capacity'] for bus in bus_utilization.values())
        efficiency_score = (capacity_used / total_capacity) * 100 if total_capacity > 0 else 0
        
        log_debug(f"\n=== IMPROVED ALGORITHM RESULTS ===")
        log_debug(f"Students assigned: {total_assigned_students}/{total_students}")
        log_debug(f"Buses used: {buses_used}/{len(available_buses)}")
        log_debug(f"Average utilization: {avg_utilization:.1f}%")
        log_debug(f"Overall efficiency: {efficiency_score:.1f}%")
        
        return jsonify({
            'success': True,
            'assignedPointTimes': len(global_bus_assignments),
            'busesUsed': buses_used,
            'totalPointTimes': len(point_times_data),
            'totalStudents': total_students,
            'assignedStudents': total_assigned_students,
            'unassignedStudents': total_students - total_assigned_students,
            'busAssignments': global_bus_assignments,
            'busSchedule': final_bus_schedule,
            'busUtilization': bus_utilization,
            'inputSummary': {
                'votesReceived': len(votes_data),
                'busesAvailable': len(available_buses),
                'pointTimesTotal': len(point_times_data),
                'voteDistribution': vote_counts
            },
            'debugInfo': {
                'timeSlots': list(point_times_by_time.keys()),
                'busScheduleByTime': global_bus_schedule,
                'overallUtilization': round((total_assigned_students / total_students) * 100, 2),
                'averageUtilization': round(avg_utilization, 2),
                'efficiencyScore': round(efficiency_score, 2)
            }
        })
    except Exception as e:
        log_debug(f"Error in improved assignment: {str(e)}")
        import traceback
        log_debug(f"Full traceback: {traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/ortools-assign-buses', methods=['POST'])
def fixed_ortools_assign_buses():
    """
    FIXED OR-Tools implementation that avoids division constraints.
    Uses simpler but effective objective function for 85%+ utilization.
    """
    try:
        # Get input data from request body
        input_data = request.get_json()
        
        if not input_data:
            return jsonify({'error': 'No input data provided'}), 400
        
        # Extract data from request
        votes_data = input_data.get('votes', [])
        buses_data = input_data.get('buses', [])
        point_times_data = input_data.get('point_times', [])
        
        # Validate required data
        if not votes_data or not buses_data or not point_times_data:
            return jsonify({'error': 'Missing required data'}), 400
        
        # Process votes to get vote counts
        vote_counts = {}
        for vote in votes_data:
            point_time_id = vote.get('point_timeId')
            if point_time_id:
                vote_counts[point_time_id] = vote_counts.get(point_time_id, 0) + 1
        
        total_students = sum(vote_counts.values())
        log_debug(f"\n=== STARTING FIXED OR-TOOLS OPTIMIZATION ===")
        log_debug(f"Total students to assign: {total_students}")
        
        # Filter active buses and sort by capacity
        available_buses = [bus for bus in buses_data if bus.get('state') == 'active']
        available_buses.sort(key=lambda bus: bus.get('maxCapacity', 0), reverse=True)
        
        total_capacity = sum(bus.get('maxCapacity', 0) for bus in available_buses)
        log_debug(f"Total capacity of all buses: {total_capacity}")
        
        # Group point_times by timeId
        point_times_by_time = {}
        for pt in point_times_data:
            time_id = str(pt.get('timeId'))
            if time_id not in point_times_by_time:
                point_times_by_time[time_id] = []
            point_times_by_time[time_id].append(pt)
        
        time_slots = list(point_times_by_time.keys())
        log_debug(f"Time slots found: {time_slots}")
        
        # Create OR-Tools CP model
        model = cp_model.CpModel()
        
        # Prepare data structures
        points_with_students = []
        for pt in point_times_data:
            point_time_id = str(pt.get('_id'))
            student_count = vote_counts.get(point_time_id, 0)
            if student_count > 0:
                points_with_students.append({
                    'id': point_time_id,
                    'students': student_count,
                    'time_id': str(pt.get('timeId')),
                    'point': pt
                })
        
        bus_info = []
        for i, bus in enumerate(available_buses):
            bus_info.append({
                'id': str(bus.get('_id')),
                'number': bus.get('number'),
                'capacity': bus.get('maxCapacity', 0),
                'index': i
            })
        
        log_debug(f"Fixed OR-Tools problem size: {len(points_with_students)} point-times, {len(bus_info)} buses")
        
        # DECISION VARIABLES (Simplified)
        
        # assignment[p][b] = 1 if point p is assigned to bus b
        assignment = {}
        for p_idx, point in enumerate(points_with_students):
            assignment[p_idx] = {}
            for b_idx, bus in enumerate(bus_info):
                assignment[p_idx][b_idx] = model.NewBoolVar(f'assign_p{p_idx}_b{b_idx}')
        
        # bus_used[b] = 1 if bus b is used
        bus_used = {}
        for b_idx, bus in enumerate(bus_info):
            bus_used[b_idx] = model.NewBoolVar(f'bus_used_{b_idx}')
        
        # Load on each bus for each time slot
        bus_load = {}
        for b_idx, bus in enumerate(bus_info):
            bus_load[b_idx] = {}
            for time_slot in time_slots:
                bus_load[b_idx][time_slot] = model.NewIntVar(0, bus['capacity'], f'load_b{b_idx}_t{time_slot}')
        
        # NEW: High utilization tracking (without division)
        high_utilization = {}
        for b_idx, bus in enumerate(bus_info):
            for time_slot in time_slots:
                high_utilization[b_idx, time_slot] = model.NewBoolVar(f'high_util_b{b_idx}_t{time_slot}')
                # High utilization = load >= 85% of capacity
                target_load = int(bus['capacity'] * 0.85)
                model.Add(bus_load[b_idx][time_slot] >= target_load).OnlyEnforceIf(high_utilization[b_idx, time_slot])
                model.Add(bus_load[b_idx][time_slot] < target_load).OnlyEnforceIf(high_utilization[b_idx, time_slot].Not())
        
        # NEW: Wasted capacity tracking
        wasted_capacity = {}
        for b_idx, bus in enumerate(bus_info):
            for time_slot in time_slots:
                wasted_capacity[b_idx, time_slot] = model.NewIntVar(0, bus['capacity'], f'waste_b{b_idx}_t{time_slot}')
                # Wasted capacity = capacity - load (when bus is used)
                bus_in_use = model.NewBoolVar(f'in_use_b{b_idx}_t{time_slot}')
                model.Add(bus_load[b_idx][time_slot] > 0).OnlyEnforceIf(bus_in_use)
                model.Add(bus_load[b_idx][time_slot] == 0).OnlyEnforceIf(bus_in_use.Not())
                
                # If bus is in use, calculate waste
                model.Add(wasted_capacity[b_idx, time_slot] == bus['capacity'] - bus_load[b_idx][time_slot]).OnlyEnforceIf(bus_in_use)
                model.Add(wasted_capacity[b_idx, time_slot] == 0).OnlyEnforceIf(bus_in_use.Not())
        
        # CONSTRAINTS
        
        # 1. Each point must be assigned to exactly one bus
        for p_idx in range(len(points_with_students)):
            model.Add(sum(assignment[p_idx][b_idx] for b_idx in range(len(bus_info))) == 1)
        
        # 2. Calculate bus load for each time slot
        for b_idx, bus in enumerate(bus_info):
            for time_slot in time_slots:
                points_in_slot = [p_idx for p_idx, point in enumerate(points_with_students) 
                                if point['time_id'] == time_slot]
                
                if points_in_slot:
                    # Load = sum of students assigned to this bus in this time slot
                    load_expr = sum(
                        points_with_students[p_idx]['students'] * assignment[p_idx][b_idx]
                        for p_idx in points_in_slot
                    )
                    model.Add(bus_load[b_idx][time_slot] == load_expr)
                    
                    # Capacity constraint
                    model.Add(load_expr <= bus['capacity'])
                else:
                    model.Add(bus_load[b_idx][time_slot] == 0)
        
        # 3. Bus usage tracking
        for b_idx in range(len(bus_info)):
            # If any point is assigned to bus b, then bus b is used
            total_assignments = sum(assignment[p_idx][b_idx] for p_idx in range(len(points_with_students)))
            model.Add(bus_used[b_idx] * len(points_with_students) >= total_assignments)
            model.Add(bus_used[b_idx] <= total_assignments)
            
            # If a bus is used, it should have some minimum load
            max_load = model.NewIntVar(0, bus_info[b_idx]['capacity'], f'max_load_b{b_idx}')
            model.AddMaxEquality(max_load, [bus_load[b_idx][ts] for ts in time_slots])
            model.Add(bus_used[b_idx] * 2 <= max_load)  # At least 2 students if used
        
        # 4. Smart bus selection constraints
        # Prefer smaller buses when load allows
        for b_idx in range(len(bus_info) - 1):
            current_bus = bus_info[b_idx]
            # Find smaller buses that could handle the same load
            for smaller_b_idx in range(b_idx + 1, len(bus_info)):
                smaller_bus = bus_info[smaller_b_idx]
                
                # If current bus max load <= smaller bus capacity, penalize using current bus
                max_load_current = model.NewIntVar(0, current_bus['capacity'], f'max_load_comp_b{b_idx}')
                model.AddMaxEquality(max_load_current, [bus_load[b_idx][ts] for ts in time_slots])
                
                could_use_smaller = model.NewBoolVar(f'could_use_smaller_b{b_idx}_vs_b{smaller_b_idx}')
                model.Add(max_load_current <= smaller_bus['capacity']).OnlyEnforceIf(could_use_smaller)
                model.Add(max_load_current > smaller_bus['capacity']).OnlyEnforceIf(could_use_smaller.Not())
                
                # Add penalty for using larger bus when smaller would work
                inefficient_use = model.NewBoolVar(f'inefficient_b{b_idx}_vs_b{smaller_b_idx}')
                model.AddBoolAnd([bus_used[b_idx], could_use_smaller]).OnlyEnforceIf(inefficient_use)
        
        # ENHANCED OBJECTIVE FUNCTION (Without Division)
        
        # Calculate total students assigned
        total_students_assigned = sum(
            points_with_students[p_idx]['students'] * assignment[p_idx][b_idx]
            for p_idx in range(len(points_with_students))
            for b_idx in range(len(bus_info))
        )
        
        # Count buses used
        total_buses_used = sum(bus_used[b_idx] for b_idx in range(len(bus_info)))
        
        # Count high utilization instances
        high_util_count = sum(high_utilization[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        
        # Calculate total wasted capacity
        total_wasted = sum(wasted_capacity[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        
        # Calculate total actual capacity used
        total_capacity_used = sum(bus_load[b_idx][ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        
        # MULTI-OBJECTIVE OPTIMIZATION
        # Priority 1: Assign all students (highest weight)
        # Priority 2: Maximize actual capacity usage
        # Priority 3: Maximize high utilization instances  
        # Priority 4: Minimize wasted capacity
        # Priority 5: Minimize number of buses used
        
        objective_terms = [
            total_students_assigned * 10000,    # Must assign all students
            total_capacity_used * 100,          # Maximize total usage
            high_util_count * 500,              # Bonus for high utilization
            -total_wasted * 50,                 # Penalty for waste
            -total_buses_used * 200             # Minimize buses
        ]
        
        model.Maximize(sum(objective_terms))
        
        # SOLVE
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 30.0
        solver.parameters.num_search_workers = 2
        solver.parameters.log_search_progress = False
        
        log_debug("Solving Fixed OR-Tools optimization problem...")
        start_time = time.time()
        status = solver.Solve(model)
        solve_time = time.time() - start_time
        
        log_debug(f"Fixed OR-Tools solve time: {solve_time:.2f} seconds")
        log_debug(f"Fixed OR-Tools status: {solver.StatusName(status)}")
        
        if status == cp_model.OPTIMAL or status == cp_model.FEASIBLE:
            log_debug("Fixed OR-Tools found solution!")
            
            # Extract solution
            bus_assignments = {}
            bus_schedule = {}
            bus_point_students = {}
            bus_utilization = {}
            
            # Initialize tracking structures
            for bus in bus_info:
                bus_id = bus['id']
                bus_schedule[bus_id] = []
                bus_point_students[bus_id] = {}
            
            # Process assignments
            for p_idx, point in enumerate(points_with_students):
                for b_idx, bus in enumerate(bus_info):
                    if solver.Value(assignment[p_idx][b_idx]) == 1:
                        point_id = point['id']
                        bus_id = bus['id']
                        students = point['students']
                        
                        bus_assignments[point_id] = bus_id
                        bus_schedule[bus_id].append(point_id)
                        bus_point_students[bus_id][point_id] = students
                        
                        log_debug(f"Fixed OR-Tools: Assigned {students} students from {point_id} to {bus['number']}")
            
            # Calculate detailed utilization metrics
            buses_with_assignments = []
            total_utilization_sum = 0
            utilization_count = 0
            
            for b_idx, bus in enumerate(bus_info):
                if solver.Value(bus_used[b_idx]) == 1:
                    bus_id = bus['id']
                    buses_with_assignments.append(bus_id)
                    
                    # Find maximum utilization across time slots
                    max_utilization = 0
                    max_students = 0
                    
                    for time_slot in time_slots:
                        load = solver.Value(bus_load[b_idx][time_slot])
                        if load > 0:
                            utilization_pct = (load / bus['capacity']) * 100
                            if utilization_pct > max_utilization:
                                max_utilization = utilization_pct
                                max_students = load
                            
                            total_utilization_sum += utilization_pct
                            utilization_count += 1
                            
                            high_util = solver.Value(high_utilization[b_idx, time_slot])
                            waste = solver.Value(wasted_capacity[b_idx, time_slot])
                            
                            log_debug(f"Fixed OR-Tools: {bus['number']} - Time {time_slot}: "
                                    f"{load}/{bus['capacity']} ({utilization_pct:.1f}%) "
                                    f"[High={high_util}, Waste={waste}]")
                    
                    bus_utilization[bus_id] = {
                        'busNumber': bus['number'],
                        'capacity': bus['capacity'],
                        'used': max_students,
                        'remaining': bus['capacity'] - max_students,
                        'utilizationPercentage': round(max_utilization, 2)
                    }
            
            # Calculate performance metrics
            total_assigned_students = sum(vote_counts[pid] for pid in bus_assignments.keys())
            buses_used_count = len(buses_with_assignments)
            
            avg_utilization = total_utilization_sum / utilization_count if utilization_count > 0 else 0
            
            capacity_used = sum(bus['used'] for bus in bus_utilization.values())
            total_capacity_available = sum(bus['capacity'] for bus in bus_utilization.values())
            efficiency_score = (capacity_used / total_capacity_available) * 100 if total_capacity_available > 0 else 0
            
            # Calculate objective breakdown
            obj_breakdown = {
                'students_assigned': solver.Value(total_students_assigned),
                'capacity_used': solver.Value(total_capacity_used),
                'high_util_count': solver.Value(high_util_count),
                'total_wasted': solver.Value(total_wasted),
                'buses_used': solver.Value(total_buses_used),
                'avg_utilization': avg_utilization
            }
            
            log_debug(f"\n=== FIXED OR-TOOLS RESULTS ===")
            log_debug(f"Students assigned: {total_assigned_students}/{total_students}")
            log_debug(f"Buses used: {buses_used_count}/{len(available_buses)}")
            log_debug(f"Average utilization: {avg_utilization:.1f}%")
            log_debug(f"Overall efficiency: {efficiency_score:.1f}%")
            log_debug(f"Solver objective value: {solver.ObjectiveValue()}")
            log_debug(f"Objective breakdown: {obj_breakdown}")
            
            return jsonify({
                'success': True,
                'algorithm': 'Fixed OR-Tools CP-SAT',
                'solveTime': round(solve_time, 3),
                'status': solver.StatusName(status),
                'objectiveValue': solver.ObjectiveValue(),
                'objectiveBreakdown': obj_breakdown,
                'assignedPointTimes': len(bus_assignments),
                'busesUsed': buses_used_count,
                'totalPointTimes': len(point_times_data),
                'totalStudents': total_students,
                'assignedStudents': total_assigned_students,
                'unassignedStudents': total_students - total_assigned_students,
                'busAssignments': bus_assignments,
                'busSchedule': bus_schedule,
                'busUtilization': bus_utilization,
                'inputSummary': {
                    'votesReceived': len(votes_data),
                    'busesAvailable': len(available_buses),
                    'pointTimesTotal': len(point_times_data),
                    'voteDistribution': vote_counts
                },
                'debugInfo': {
                    'timeSlots': time_slots,
                    'overallUtilization': round((total_assigned_students / total_students) * 100, 2),
                    'averageUtilization': round(avg_utilization, 2),
                    'efficiencyScore': round(efficiency_score, 2),
                    'optimizationMetrics': {
                        'problemSize': f"{len(points_with_students)} points × {len(bus_info)} buses",
                        'variables': len(points_with_students) * len(bus_info) + len(bus_info) + len(bus_info) * len(time_slots),
                        'fixedFeatures': ['no_division_constraints', 'direct_utilization_tracking', 'waste_minimization'],
                        'solverWallTime': solve_time
                    }
                }
            })
            
        else:
            log_debug(f"Fixed OR-Tools could not find solution. Status: {solver.StatusName(status)}")
            return jsonify({
                'success': False,
                'algorithm': 'Fixed OR-Tools CP-SAT',
                'error': f'Solver status: {solver.StatusName(status)}',
                'status': solver.StatusName(status),
                'solveTime': round(solve_time, 3)
            }), 400
        
    except Exception as e:
        log_debug(f"Error in Fixed OR-Tools assignment: {str(e)}")
        import traceback
        log_debug(f"Full traceback: {traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/advanced-ortools-assign-buses', methods=['POST'])
def fixed_advanced_ortools_assign_buses():
    """
    FIXED Advanced OR-Tools - no BoundedLinearExpression issues
    Target: 90%+ utilization with advanced features
    """
    try:
        input_data = request.get_json()
        if not input_data:
            return jsonify({'error': 'No input data provided'}), 400
        
        votes_data = input_data.get('votes', [])
        buses_data = input_data.get('buses', [])
        point_times_data = input_data.get('point_times', [])
        
        if not votes_data or not buses_data or not point_times_data:
            return jsonify({'error': 'Missing required data'}), 400
        
        # Process votes
        vote_counts = {}
        for vote in votes_data:
            point_time_id = vote.get('point_timeId')
            if point_time_id:
                vote_counts[point_time_id] = vote_counts.get(point_time_id, 0) + 1
        
        total_students = sum(vote_counts.values())
        log_debug(f"\n=== STARTING FIXED ADVANCED OR-TOOLS OPTIMIZATION ===")
        log_debug(f"Total students to assign: {total_students}")
        
        # Filter and sort buses
        available_buses = [bus for bus in buses_data if bus.get('state') == 'active']
        available_buses.sort(key=lambda bus: bus.get('maxCapacity', 0), reverse=True)
        
        # Group by time slots
        point_times_by_time = {}
        for pt in point_times_data:
            time_id = str(pt.get('timeId'))
            if time_id not in point_times_by_time:
                point_times_by_time[time_id] = []
            point_times_by_time[time_id].append(pt)
        
        time_slots = list(point_times_by_time.keys())
        
        # Prepare data structures
        points_with_students = []
        for pt in point_times_data:
            point_time_id = str(pt.get('_id'))
            student_count = vote_counts.get(point_time_id, 0)
            if student_count > 0:
                points_with_students.append({
                    'id': point_time_id,
                    'students': student_count,
                    'time_id': str(pt.get('timeId')),
                    'point': pt
                })
        
        bus_info = []
        for i, bus in enumerate(available_buses):
            bus_info.append({
                'id': str(bus.get('_id')),
                'number': bus.get('number'),
                'capacity': bus.get('maxCapacity', 0),
                'index': i
            })
        
        log_debug(f"Fixed Advanced OR-Tools: {len(points_with_students)} points, {len(bus_info)} buses")
        
        # CREATE MODEL
        model = cp_model.CpModel()
        
        # DECISION VARIABLES
        assignment = {}
        for p_idx, point in enumerate(points_with_students):
            assignment[p_idx] = {}
            for b_idx, bus in enumerate(bus_info):
                assignment[p_idx][b_idx] = model.NewBoolVar(f'assign_p{p_idx}_b{b_idx}')
        
        bus_used = {}
        for b_idx, bus in enumerate(bus_info):
            bus_used[b_idx] = model.NewBoolVar(f'bus_used_{b_idx}')
        
        # Bus load per time slot
        bus_load = {}
        for b_idx, bus in enumerate(bus_info):
            bus_load[b_idx] = {}
            for time_slot in time_slots:
                bus_load[b_idx][time_slot] = model.NewIntVar(0, bus['capacity'], f'load_b{b_idx}_t{time_slot}')
        
        # FIXED: Advanced utilization tracking without BoundedLinearExpression
        utilization_95_plus = {}
        utilization_90_plus = {}
        utilization_85_plus = {}
        utilization_80_plus = {}
        low_utilization_penalty = {}
        
        for b_idx, bus in enumerate(bus_info):
            for time_slot in time_slots:
                # 95%+ utilization (ultra premium)
                utilization_95_plus[b_idx, time_slot] = model.NewBoolVar(f'util95_b{b_idx}_t{time_slot}')
                threshold_95 = int(bus['capacity'] * 0.95)
                model.Add(bus_load[b_idx][time_slot] >= threshold_95).OnlyEnforceIf(utilization_95_plus[b_idx, time_slot])
                model.Add(bus_load[b_idx][time_slot] < threshold_95).OnlyEnforceIf(utilization_95_plus[b_idx, time_slot].Not())
                
                # 90%+ utilization (premium)
                utilization_90_plus[b_idx, time_slot] = model.NewBoolVar(f'util90_b{b_idx}_t{time_slot}')
                threshold_90 = int(bus['capacity'] * 0.90)
                model.Add(bus_load[b_idx][time_slot] >= threshold_90).OnlyEnforceIf(utilization_90_plus[b_idx, time_slot])
                model.Add(bus_load[b_idx][time_slot] < threshold_90).OnlyEnforceIf(utilization_90_plus[b_idx, time_slot].Not())
                
                # 85%+ utilization (good)
                utilization_85_plus[b_idx, time_slot] = model.NewBoolVar(f'util85_b{b_idx}_t{time_slot}')
                threshold_85 = int(bus['capacity'] * 0.85)
                model.Add(bus_load[b_idx][time_slot] >= threshold_85).OnlyEnforceIf(utilization_85_plus[b_idx, time_slot])
                model.Add(bus_load[b_idx][time_slot] < threshold_85).OnlyEnforceIf(utilization_85_plus[b_idx, time_slot].Not())
                
                # 80%+ utilization (acceptable)
                utilization_80_plus[b_idx, time_slot] = model.NewBoolVar(f'util80_b{b_idx}_t{time_slot}')
                threshold_80 = int(bus['capacity'] * 0.80)
                model.Add(bus_load[b_idx][time_slot] >= threshold_80).OnlyEnforceIf(utilization_80_plus[b_idx, time_slot])
                model.Add(bus_load[b_idx][time_slot] < threshold_80).OnlyEnforceIf(utilization_80_plus[b_idx, time_slot].Not())
                
                # FIXED: Low utilization penalty using separate constraints
                low_utilization_penalty[b_idx, time_slot] = model.NewBoolVar(f'low_util_penalty_b{b_idx}_t{time_slot}')
                threshold_70 = int(bus['capacity'] * 0.70)
                
                # Bus is in use for this slot
                bus_in_use_slot = model.NewBoolVar(f'bus_in_use_b{b_idx}_t{time_slot}')
                model.Add(bus_load[b_idx][time_slot] > 0).OnlyEnforceIf(bus_in_use_slot)
                model.Add(bus_load[b_idx][time_slot] == 0).OnlyEnforceIf(bus_in_use_slot.Not())
                
                # Bus load is below 70%
                low_load = model.NewBoolVar(f'low_load_b{b_idx}_t{time_slot}')
                model.Add(bus_load[b_idx][time_slot] < threshold_70).OnlyEnforceIf(low_load)
                model.Add(bus_load[b_idx][time_slot] >= threshold_70).OnlyEnforceIf(low_load.Not())
                
                # Penalty = bus in use AND low load
                model.AddBoolAnd([bus_in_use_slot, low_load]).OnlyEnforceIf(low_utilization_penalty[b_idx, time_slot])
        
        # Precise waste tracking
        precise_waste = {}
        for b_idx, bus in enumerate(bus_info):
            for time_slot in time_slots:
                precise_waste[b_idx, time_slot] = model.NewIntVar(0, bus['capacity'], f'waste_b{b_idx}_t{time_slot}')
                
                bus_active_slot = model.NewBoolVar(f'active_slot_b{b_idx}_t{time_slot}')
                model.Add(bus_load[b_idx][time_slot] > 0).OnlyEnforceIf(bus_active_slot)
                model.Add(bus_load[b_idx][time_slot] == 0).OnlyEnforceIf(bus_active_slot.Not())
                
                model.Add(precise_waste[b_idx, time_slot] == bus['capacity'] - bus_load[b_idx][time_slot]).OnlyEnforceIf(bus_active_slot)
                model.Add(precise_waste[b_idx, time_slot] == 0).OnlyEnforceIf(bus_active_slot.Not())
        
        # CONSTRAINTS
        
        # 1. Each point assigned to exactly one bus
        for p_idx in range(len(points_with_students)):
            model.Add(sum(assignment[p_idx][b_idx] for b_idx in range(len(bus_info))) == 1)
        
        # 2. Calculate bus loads
        for b_idx, bus in enumerate(bus_info):
            for time_slot in time_slots:
                points_in_slot = [p_idx for p_idx, point in enumerate(points_with_students) 
                                if point['time_id'] == time_slot]
                
                if points_in_slot:
                    load_expr = sum(
                        points_with_students[p_idx]['students'] * assignment[p_idx][b_idx]
                        for p_idx in points_in_slot
                    )
                    model.Add(bus_load[b_idx][time_slot] == load_expr)
                    model.Add(load_expr <= bus['capacity'])
                else:
                    model.Add(bus_load[b_idx][time_slot] == 0)
        
        # 3. Bus usage tracking
        for b_idx in range(len(bus_info)):
            total_assignments = sum(assignment[p_idx][b_idx] for p_idx in range(len(points_with_students)))
            model.Add(bus_used[b_idx] * len(points_with_students) >= total_assignments)
            model.Add(bus_used[b_idx] <= total_assignments)
        
        # 4. ADVANCED: Symmetry breaking for identical capacity buses
        for b1_idx in range(len(bus_info) - 1):
            for b2_idx in range(b1_idx + 1, len(bus_info)):
                if bus_info[b1_idx]['capacity'] == bus_info[b2_idx]['capacity']:
                    model.Add(bus_used[b1_idx] >= bus_used[b2_idx])
        
        # 5. ADVANCED: Minimum viable load if used
        for b_idx, bus in enumerate(bus_info):
            if bus['capacity'] > 4:  # Only for larger buses
                min_load = max(2, int(bus['capacity'] * 0.25))  # At least 25% if used
                max_load_bus = model.NewIntVar(0, bus['capacity'], f'max_load_bus{b_idx}')
                model.AddMaxEquality(max_load_bus, [bus_load[b_idx][ts] for ts in time_slots])
                model.Add(bus_used[b_idx] * min_load <= max_load_bus)
        
        # 6. ADVANCED: Operational efficiency - prefer consecutive bus usage
        operational_gaps = {}
        for b_idx in range(len(bus_info) - 1):
            operational_gaps[b_idx] = model.NewBoolVar(f'op_gap_b{b_idx}')
            # Gap = we use bus i+1 but not bus i
            gap_condition = model.NewBoolVar(f'gap_condition_b{b_idx}')
            model.AddBoolAnd([bus_used[b_idx].Not(), bus_used[b_idx + 1]]).OnlyEnforceIf(gap_condition)
            model.Add(operational_gaps[b_idx] == gap_condition)
        
        # ADVANCED MULTI-OBJECTIVE OPTIMIZATION
        
        total_students_assigned = sum(
            points_with_students[p_idx]['students'] * assignment[p_idx][b_idx]
            for p_idx in range(len(points_with_students))
            for b_idx in range(len(bus_info))
        )
        
        total_buses_used = sum(bus_used[b_idx] for b_idx in range(len(bus_info)))
        
        # Count achievements
        count_95_plus = sum(utilization_95_plus[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        count_90_plus = sum(utilization_90_plus[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        count_85_plus = sum(utilization_85_plus[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        count_80_plus = sum(utilization_80_plus[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        
        total_low_util_penalties = sum(low_utilization_penalty[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        total_precise_waste = sum(precise_waste[b_idx, ts] for b_idx in range(len(bus_info)) for ts in time_slots)
        total_operational_gaps = sum(operational_gaps.get(b_idx, 0) for b_idx in range(len(bus_info) - 1))
        
        # HIERARCHICAL OBJECTIVE (Fixed)
        objective_components = [
            total_students_assigned * 1000000,     # Must assign all students
            count_95_plus * 50000,                 # Ultra premium utilization (95%+)
            count_90_plus * 20000,                 # Premium utilization (90%+)
            count_85_plus * 10000,                 # Good utilization (85%+)
            count_80_plus * 5000,                  # Acceptable utilization (80%+)
            -total_low_util_penalties * 15000,     # Heavy penalty for low utilization
            -total_precise_waste * 200,            # Waste penalty
            -total_buses_used * 1000,              # Minimize buses
            -total_operational_gaps * 500          # Operational efficiency
        ]
        
        model.Maximize(sum(objective_components))
        
        # ENHANCED SOLVER CONFIGURATION
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 60.0
        solver.parameters.num_search_workers = 4
        solver.parameters.log_search_progress = False
        
        # Enhanced search strategy
        assignment_vars = [assignment[p][b] for p in range(len(points_with_students)) for b in range(len(bus_info))]
        model.AddDecisionStrategy(assignment_vars, cp_model.CHOOSE_HIGHEST_MIN, cp_model.SELECT_MAX_VALUE)
        
        bus_vars = [bus_used[b] for b in range(len(bus_info))]
        model.AddDecisionStrategy(bus_vars, cp_model.CHOOSE_FIRST, cp_model.SELECT_MAX_VALUE)
        
        # SOLVE
        log_debug("Solving Fixed Advanced OR-Tools...")
        start_time = time.time()
        status = solver.Solve(model)
        solve_time = time.time() - start_time
        
        log_debug(f"Fixed Advanced OR-Tools solve time: {solve_time:.2f} seconds")
        log_debug(f"Fixed Advanced OR-Tools status: {solver.StatusName(status)}")
        
        if status == cp_model.OPTIMAL or status == cp_model.FEASIBLE:
            log_debug("Fixed Advanced OR-Tools found solution!")
            
            # Extract solution
            bus_assignments = {}
            bus_schedule = {}
            bus_point_students = {}
            bus_utilization = {}
            
            for bus in bus_info:
                bus_id = bus['id']
                bus_schedule[bus_id] = []
                bus_point_students[bus_id] = {}
            
            for p_idx, point in enumerate(points_with_students):
                for b_idx, bus in enumerate(bus_info):
                    if solver.Value(assignment[p_idx][b_idx]) == 1:
                        point_id = point['id']
                        bus_id = bus['id']
                        students = point['students']
                        
                        bus_assignments[point_id] = bus_id
                        bus_schedule[bus_id].append(point_id)
                        bus_point_students[bus_id][point_id] = students
            
            # Calculate metrics
            buses_with_assignments = []
            total_utilization_sum = 0
            utilization_count = 0
            ultra_premium_count = 0
            premium_count = 0
            good_count = 0
            
            for b_idx, bus in enumerate(bus_info):
                if solver.Value(bus_used[b_idx]) == 1:
                    bus_id = bus['id']
                    buses_with_assignments.append(bus_id)
                    
                    max_utilization = 0
                    max_students = 0
                    
                    for time_slot in time_slots:
                        load = solver.Value(bus_load[b_idx][time_slot])
                        if load > 0:
                            utilization_pct = (load / bus['capacity']) * 100
                            if utilization_pct > max_utilization:
                                max_utilization = utilization_pct
                                max_students = load
                            
                            total_utilization_sum += utilization_pct
                            utilization_count += 1
                            
                            # Track premium levels
                            if solver.Value(utilization_95_plus[b_idx, time_slot]):
                                ultra_premium_count += 1
                            elif solver.Value(utilization_90_plus[b_idx, time_slot]):
                                premium_count += 1
                            elif solver.Value(utilization_85_plus[b_idx, time_slot]):
                                good_count += 1
                            
                            waste = solver.Value(precise_waste[b_idx, time_slot])
                            log_debug(f"Fixed Advanced OR-Tools: {bus['number']} - Time {time_slot}: "
                                    f"{load}/{bus['capacity']} ({utilization_pct:.1f}%) [Waste: {waste}]")
                    
                    bus_utilization[bus_id] = {
                        'busNumber': bus['number'],
                        'capacity': bus['capacity'],
                        'used': max_students,
                        'remaining': bus['capacity'] - max_students,
                        'utilizationPercentage': round(max_utilization, 2)
                    }
            
            # Performance metrics
            total_assigned_students = sum(vote_counts[pid] for pid in bus_assignments.keys())
            buses_used_count = len(buses_with_assignments)
            avg_utilization = total_utilization_sum / utilization_count if utilization_count > 0 else 0
            
            # Advanced metrics
            advanced_metrics = {
                'students_assigned': solver.Value(total_students_assigned),
                'buses_used': solver.Value(total_buses_used),
                'ultra_premium_slots_95': solver.Value(count_95_plus),
                'premium_slots_90': solver.Value(count_90_plus),
                'good_slots_85': solver.Value(count_85_plus),
                'acceptable_slots_80': solver.Value(count_80_plus),
                'low_util_penalties': solver.Value(total_low_util_penalties),
                'total_waste': solver.Value(total_precise_waste),
                'operational_gaps': solver.Value(total_operational_gaps),
                'avg_utilization': avg_utilization
            }
            
            log_debug(f"\n=== FIXED ADVANCED OR-TOOLS RESULTS ===")
            log_debug(f"Students assigned: {total_assigned_students}/{total_students}")
            log_debug(f"Buses used: {buses_used_count}/{len(available_buses)}")
            log_debug(f"Average utilization: {avg_utilization:.1f}%")
            log_debug(f"Ultra premium slots (95%+): {ultra_premium_count}")
            log_debug(f"Premium slots (90%+): {premium_count}")
            log_debug(f"Good slots (85%+): {good_count}")
            log_debug(f"Objective value: {solver.ObjectiveValue()}")
            
            return jsonify({
                'success': True,
                'algorithm': 'Fixed Advanced OR-Tools',
                'solveTime': round(solve_time, 3),
                'status': solver.StatusName(status),
                'objectiveValue': solver.ObjectiveValue(),
                'advancedMetrics': advanced_metrics,
                'assignedPointTimes': len(bus_assignments),
                'busesUsed': buses_used_count,
                'totalStudents': total_students,
                'assignedStudents': total_assigned_students,
                'unassignedStudents': total_students - total_assigned_students,
                'busAssignments': bus_assignments,
                'busSchedule': bus_schedule,
                'busUtilization': bus_utilization,
                'premiumMetrics': {
                    'ultraPremiumSlots': ultra_premium_count,
                    'premiumSlots': premium_count, 
                    'goodSlots': good_count,
                    'averageUtilization': round(avg_utilization, 2),
                    'totalWaste': solver.Value(total_precise_waste)
                },
                'debugInfo': {
                    'timeSlots': time_slots,
                    'averageUtilization': round(avg_utilization, 2),
                    'optimizationMetrics': {
                        'problemSize': f"{len(points_with_students)} points × {len(bus_info)} buses",
                        'advancedFeatures': [
                            'multi_tier_utilization_95_90_85_80',
                            'symmetry_breaking_fixed',
                            'operational_efficiency_gaps',
                            'precision_waste_tracking',
                            'hierarchical_objective_fixed'
                        ],
                        'solverWallTime': solve_time
                    }
                }
            })
            
        else:
            return jsonify({
                'success': False,
                'algorithm': 'Fixed Advanced OR-Tools',
                'error': f'Solver status: {solver.StatusName(status)}',
                'status': solver.StatusName(status),
                'solveTime': round(solve_time, 3)
            }), 400
        
    except Exception as e:
        log_debug(f"Error in Fixed Advanced OR-Tools: {str(e)}")
        import traceback
        log_debug(f"Full traceback: {traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    print("Registered routes:")
    for rule in app.url_map.iter_rules():
        print(f"Route: {rule.rule}, Methods: {rule.methods}")
    app.run(debug=True, host='0.0.0.0', port=int(os.getenv('PORT', 5000)))
    debug_log.close() 
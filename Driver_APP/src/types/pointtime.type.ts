import { Point } from "./points.type";
import { Time } from "./time.type";


export interface Vote {
  point_timeId: string;
  studentId: string;
}

export interface Bus {
  _id: string;
  number: string;
  maxCapacity: number;
  state: string;
}
export interface PointTimeWithDetails {
  _id: string;
  pointId: Point;
  timeId: Time;
  busId?: Bus | null;
  date: string; // Include date since your example has it
  isRunning:boolean;
 
}

export interface PointTimeDetailsResponse {
  votes: Vote[];
  buses: Bus[];
  point_times: PointTimeWithDetails[];
}

export interface PointTime {
  _id: string;
  pointId: string;
  timeId: string;
  busId?: string;
  isRunning: boolean | false;
}

export interface CreatePointTimeDto {
  pointId: string;
  timeId: string;
  busId?: string;
  date?: Date;
  isRunning :boolean;
}

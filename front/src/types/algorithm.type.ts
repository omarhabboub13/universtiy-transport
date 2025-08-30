// types/algorithm.types.ts
export interface Bus {
  _id: string;
  number: string;
  maxCapacity: number;
  state: string;
}

export interface PointTime {
  _id: string;
  pointId: string;
  timeId: string;
  point?: {
    name: string;
    locationX: number;
    locationY: number;
  };
}

export interface Vote {
  point_timeId: string;
  studentId: string;
}

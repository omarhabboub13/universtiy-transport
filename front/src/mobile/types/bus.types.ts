export interface Bus {
  _id: string;
  number: string;
  plateNumber: string;
  capacity: number; // <== Make sure this is here
  photo?: string;
  state: "active" | "inactive";
  currentLocationX: number;
  currentLocationY: number;
}

// types/bus.types.ts

export interface CreateBusDto {
  number: string;
  plateNumber: string;
  capacity: number;
  state: "active" | "inactive";
  currentLocationX: number;
  currentLocationY: number;
  photo?: File | null;
}

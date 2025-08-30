export interface Bus {
  _id: string;
  number: string;
  plateNumber: string;
  capacity: number;
  photo?: string;
  state: "active" | "inactive";
  currentLocationX: number;
  currentLocationY: number;
}

export interface CreateBusDto {
  number: string;
  plateNumber: string;
  capacity: number;
  state: "active" | "inactive";
  currentLocationX: number;
  currentLocationY: number;
  photo?: File | null;
}

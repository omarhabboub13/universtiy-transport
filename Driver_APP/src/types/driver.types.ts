export interface Driver {
  _id: string;
  name: string;
  phone: string;
  BusId: string;
  isActive:boolean;
}

export type CreateDriverPayload = Omit<Driver, "_id">;
export type UpdateDriverPayload = Partial<Omit<Driver, "_id">>;

export interface Point {
  _id: string;
  location: string;
  locationX: number;
  locationY: number;
  lineId: string;
}

export type CreatePointPayload = Omit<Point, "_id">;

export type UpdatePointPayload = Partial<Omit<Point, "_id">>;

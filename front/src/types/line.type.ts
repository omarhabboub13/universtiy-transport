export interface Line {
  _id: string;
  name: string;
}

export interface LineWithPoints extends Line {
  points: {
    _id: string;
    location: string;
    locationX: number;
    locationY: number;
    lineId: string;
  }[];
}

export type CreateLinePayload = Omit<Line, "_id">;
export type UpdateLinePayload = Partial<CreateLinePayload>;

// types.ts
export interface Time {
  _id: string;
  time: string;
}

export interface CreateTimeDto {
  time: string;
}

export interface UpdateTimeDto {
  id: string;
  times: string;
}

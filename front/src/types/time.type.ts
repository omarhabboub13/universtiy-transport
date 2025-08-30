// types.ts
export interface Time {
  _id: string;
  times: string;
}

export interface CreateTimeDto {
  time: string;
}

export interface UpdateTimeDto {
  id: string;
  times: string;
}

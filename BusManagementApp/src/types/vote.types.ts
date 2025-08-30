export interface Vote {
  _id?: string;
  point_timeId: string;
  createdAt:string;
}

export interface CreateVoteDto {
  point_timeId: string;
}

export interface Vote {
  _id?: string;
  point_timeId: string;
  studentId: string;
}

export interface CreateVoteDto {
  point_timeId: string;
  studentId: string;
}

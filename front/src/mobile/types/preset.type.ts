export interface Preset {
  _id: string;
  day: string;
  start_hour: string;
  end_hour: string;
  studentId: string;
  // You can add timestamps here if needed
}

export interface CreatePresetDto {
  day: string;
  start_hour: string;
  end_hour: string;
  studentId: string;
}

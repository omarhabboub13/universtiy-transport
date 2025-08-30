export interface Preset {
  _id: string;
  day: string;
  start_hour: string;
  end_hour: string;
}

export interface CreatePresetDto {
  day: string;
  start_hour: string;
  end_hour: string;
}

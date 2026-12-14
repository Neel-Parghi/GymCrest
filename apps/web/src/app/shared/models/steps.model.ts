/** One calendar day of steps; `date` is "yyyy-MM-dd" in the member's own calendar */
export interface StepDayDto {
  date: string;
  steps: number;
}

export interface SyncStepsRequestDto {
  days: StepDayDto[];
}

export interface StepHistoryDto {
  days: StepDayDto[];
  /** When the Android app last sent steps; null if it never has */
  lastSyncedOn: string | null;
}

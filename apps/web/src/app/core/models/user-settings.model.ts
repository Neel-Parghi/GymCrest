import { FormControl, FormGroup } from '@angular/forms';
import { ActivityLevel, DietType, FitnessGoalId } from '../../shared/constants/fitness-preferences';

export interface FitnessForm {
  primaryGoal: FormControl<FitnessGoalId | ''>;
  activityLevel: FormControl<ActivityLevel | null>;
  dietPreference: FormControl<DietType | null>;
  targetWeight: FormControl<number | null>;
  targetTrainingTime: FormControl<number | null>;
  targetCaloriesBurn: FormControl<number | null>;
  trainingDaysPerWeek: FormControl<number | null>;
}

export interface NotificationsForm {
  emailNotifications: FormControl<boolean>;
}

export interface DashboardForm {
  showGymBuddy: FormControl<boolean>;
}

/** Phone reminders. Stored on the server, scheduled on the device by the Android app. Times are "HH:mm". */
export interface ReminderSettings {
  gymEnabled: boolean;
  gymTime: string;
  /** One bit per weekday: bit 0 = Sunday … bit 6 = Saturday. 127 = every day. */
  gymDays: number;
  waterEnabled: boolean;
  waterIntervalHours: number;
  waterStart: string;
  waterEnd: string;
  proteinEnabled: boolean;
  proteinTime: string;
}

export interface RemindersForm {
  gymEnabled: FormControl<boolean>;
  gymTime: FormControl<string>;
  gymDays: FormControl<number>;
  waterEnabled: FormControl<boolean>;
  waterIntervalHours: FormControl<number>;
  waterStart: FormControl<string>;
  waterEnd: FormControl<string>;
  proteinEnabled: FormControl<boolean>;
  proteinTime: FormControl<string>;
}

export interface UserPreferences {
  primaryGoal?: string;
  activityLevel?: ActivityLevel | null;
  dietPreference?: DietType | null;
  trainingDaysPerWeek?: number | null;
  targetWeight?: number | null;
  targetCalories?: number | null;
  targetProtein?: number | null;
  targetCarbs?: number | null;
  targetFats?: number | null;
  targetTrainingTime?: number | null;
  /** Own daily burn goal; null = automatic. */
  targetCaloriesBurn?: number | null;
  /** What the automatic burn goal works out to (body weight × training time). */
  autoCaloriesBurn?: number;
  emailNotificationsEnabled?: boolean;
  showGymBuddy?: boolean;
  reminders?: ReminderSettings;
}

export interface SuggestedTargets {
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFats: number;
}

export type FitnessValue = ReturnType<FormGroup<FitnessForm>['getRawValue']>;

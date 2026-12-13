namespace GymCrest.Domain.Entities
{
    public class UserPreference : BaseEntity
    {
        public Guid UserId { get; set; }
        public User User { get; set; } = null!;

        public string? PrimaryGoal { get; set; }
        public string? ExperienceLevel { get; set; } // Beginner, Intermediate, Advanced
        public double? TargetWeight { get; set; }
        public double? TargetWeightStart { get; set; }
        public int? TargetCalories { get; set; }
        public int? TargetProtein { get; set; }
        public int? TargetCarbs { get; set; }
        public int? TargetFats { get; set; }
        public int? TargetTrainingTime { get; set; }
        public int? TargetCaloriesBurn { get; set; }

        public string? DietPreference { get; set; }
        public string? ActivityLevel { get; set; }
        public int? TrainingDaysPerWeek { get; set; }
        public string? Limitations { get; set; }

        public bool EmailNotificationsEnabled { get; set; } = true;
        public bool ShowGymBuddy { get; set; } = true;

        // Phone reminders, scheduled on the device by the Android app. Times are "HH:mm", the member's local time.
        public bool GymReminderEnabled { get; set; }
        public string? GymReminderTime { get; set; }
        /// <summary>One bit per weekday: bit 0 = Sunday … bit 6 = Saturday. 127 = every day.</summary>
        public int GymReminderDays { get; set; } = 127;
        public bool WaterReminderEnabled { get; set; }
        public int WaterReminderIntervalHours { get; set; } = 2;
        public string? WaterReminderStart { get; set; }
        public string? WaterReminderEnd { get; set; }
        public bool ProteinReminderEnabled { get; set; }
        public string? ProteinReminderTime { get; set; }
    }
}

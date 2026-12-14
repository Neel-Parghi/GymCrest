namespace GymCrest.Contracts.Users
{
    /// <summary>One day's step total. Date is "yyyy-MM-dd", the calendar day on the member's phone.</summary>
    public class StepDayDto
    {
        public string Date { get; set; } = string.Empty;
        public int Steps { get; set; }
    }

    /// <summary>Daily totals the Android app read from Health Connect (usually the last 7 days).</summary>
    public class SyncStepsRequestDto
    {
        public List<StepDayDto> Days { get; set; } = new();
    }

    public class StepHistoryDto
    {
        /// <summary>Oldest first, one entry per day in the range; 0 where nothing was synced.</summary>
        public List<StepDayDto> Days { get; set; } = new();

        /// <summary>When the phone last sent steps; null if it never has.</summary>
        public DateTime? LastSyncedOn { get; set; }
    }
}

namespace GymCrest.Domain.Entities
{
    /// <summary>
    /// A member's step total for one calendar day, read from Health Connect by the Android app and synced here.
    /// The phone is the source of truth: each sync overwrites the day with the latest total.
    /// </summary>
    public class DailySteps : BaseEntity
    {
        public Guid UserId { get; set; }
        public User User { get; set; } = null!;

        /// <summary>The calendar day on the member's phone, stored as a UTC-kind midnight (date-only column).</summary>
        public DateTime Date { get; set; }

        public int Steps { get; set; }
    }
}

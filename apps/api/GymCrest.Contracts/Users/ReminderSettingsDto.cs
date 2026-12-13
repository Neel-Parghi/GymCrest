namespace GymCrest.Contracts.Users
{
    /// <summary>
    /// Phone reminders. The server only stores them; the Android app schedules them on the device.
    /// Times are "HH:mm" in the member's local time.
    /// </summary>
    public class ReminderSettingsDto
    {
        public bool GymEnabled { get; set; }
        public string GymTime { get; set; } = "18:00";
        /// <summary>One bit per weekday: bit 0 = Sunday … bit 6 = Saturday. 127 = every day.</summary>
        public int GymDays { get; set; } = 127;

        public bool WaterEnabled { get; set; }
        public int WaterIntervalHours { get; set; } = 2;
        public string WaterStart { get; set; } = "09:00";
        public string WaterEnd { get; set; } = "21:00";

        public bool ProteinEnabled { get; set; }
        public string ProteinTime { get; set; } = "19:00";
    }
}

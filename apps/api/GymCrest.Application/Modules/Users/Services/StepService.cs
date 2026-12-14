using System.Globalization;
using GymCrest.Application.Modules.Users.Interface;
using GymCrest.Contracts.Users;
using GymCrest.Domain.Entities;
using GymCrest.Domain.Interface;
using GymCrest.Shared.Helpers;

namespace GymCrest.Application.Modules.Users.Services
{
    public class StepService : IStepService
    {
        private const int MaxDaysPerSync = 31;
        // Days older than this are ignored: Health Connect only gives ~30 days anyway
        private const int MaxAgeDays = 60;
        // No one walks this much in a day; anything above is a bad reading
        private const int MaxStepsPerDay = 150_000;
        private const int MaxHistoryDays = 90;

        private readonly IUserRepository _userRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICurrentUserService _currentUserService;

        public StepService(IUserRepository userRepository, IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
        {
            _userRepository = userRepository;
            _unitOfWork = unitOfWork;
            _currentUserService = currentUserService;
        }

        public async Task SyncMyStepsAsync(SyncStepsRequestDto dto)
        {
            Guid userId = _currentUserService.UserId ?? throw new UnauthorizedAccessException("Unauthorized access.");
            if (dto.Days.Count > MaxDaysPerSync)
                throw new ArgumentException($"Send at most {MaxDaysPerSync} days at a time.");

            // The phone's calendar day can run a day ahead of IST in other time zones, so allow tomorrow
            DateTime today = AppTimeZone.TodayAsUtcDate;
            DateTime earliest = today.AddDays(-MaxAgeDays);
            DateTime latest = today.AddDays(1);

            // Last value wins if a day appears twice
            Dictionary<DateTime, int> incoming = new();
            foreach (StepDayDto day in dto.Days)
            {
                DateTime date = ParseDate(day.Date);
                if (date < earliest || date > latest) continue;
                incoming[date] = Math.Clamp(day.Steps, 0, MaxStepsPerDay);
            }
            if (incoming.Count == 0) return;

            List<DailySteps> existing = await _userRepository.GetDailyStepsAsync(userId, incoming.Keys.Min(), incoming.Keys.Max());
            Dictionary<DateTime, DailySteps> byDate = existing.ToDictionary(s => s.Date);
            DateTime now = DateTime.UtcNow;

            foreach ((DateTime date, int steps) in incoming)
            {
                if (byDate.TryGetValue(date, out DailySteps? row))
                {
                    // Health Connect can revise a day (a watch syncing late), so the phone's latest total replaces ours
                    row.Steps = steps;
                    row.ModifiedOn = now;
                    row.ModifiedBy = userId;
                }
                else
                {
                    await _userRepository.AddDailyStepsAsync(new DailySteps
                    {
                        UserId = userId,
                        Date = date,
                        Steps = steps,
                        CreatedOn = now,
                        CreatedBy = userId,
                        ModifiedOn = now
                    });
                }
            }

            await _unitOfWork.SaveChangesAsync();
        }

        public async Task<StepHistoryDto> GetMyStepsAsync(int days)
        {
            Guid userId = _currentUserService.UserId ?? throw new UnauthorizedAccessException("Unauthorized access.");
            days = Math.Clamp(days, 1, MaxHistoryDays);

            // Include tomorrow so a phone ahead of IST still sees its "today"
            DateTime to = AppTimeZone.TodayAsUtcDate.AddDays(1);
            DateTime from = AppTimeZone.TodayAsUtcDate.AddDays(-(days - 1));
            List<DailySteps> rows = await _userRepository.GetDailyStepsAsync(userId, from, to);
            Dictionary<DateTime, int> byDate = rows.ToDictionary(s => s.Date, s => s.Steps);

            StepHistoryDto history = new()
            {
                LastSyncedOn = rows.Count == 0 ? null : rows.Max(s => s.ModifiedOn ?? s.CreatedOn)
            };
            for (DateTime date = from; date <= AppTimeZone.TodayAsUtcDate; date = date.AddDays(1))
            {
                history.Days.Add(new StepDayDto
                {
                    Date = date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                    Steps = byDate.GetValueOrDefault(date)
                });
            }
            // A day ahead of IST only shows if the phone actually sent it
            if (byDate.TryGetValue(to, out int ahead))
            {
                history.Days.RemoveAt(0);
                history.Days.Add(new StepDayDto { Date = to.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture), Steps = ahead });
            }
            return history;
        }

        private static DateTime ParseDate(string value) =>
            DateTime.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateTime date)
                ? DateTime.SpecifyKind(date, DateTimeKind.Utc)
                : throw new ArgumentException("Dates must look like 2026-12-14.");
    }
}

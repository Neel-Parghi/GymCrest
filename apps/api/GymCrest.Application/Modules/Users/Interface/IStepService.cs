using GymCrest.Contracts.Users;

namespace GymCrest.Application.Modules.Users.Interface
{
    /// <summary>Daily step totals synced from the Android app (Health Connect).</summary>
    public interface IStepService
    {
        /// <summary>Saves the totals the phone sent, replacing what was stored for those days.</summary>
        Task SyncMyStepsAsync(SyncStepsRequestDto dto);

        /// <summary>The last <paramref name="days"/> days up to today, oldest first, 0 for days without data.</summary>
        Task<StepHistoryDto> GetMyStepsAsync(int days);
    }
}

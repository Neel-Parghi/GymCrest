using GymCrest.Application.Modules.Users.Interface;
using GymCrest.Contracts.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymCrest.Api.Controllers.User
{
    /// <summary>Daily steps: the Android app syncs them from Health Connect; the app and website read the history.</summary>
    [ApiController]
    [Route("api/users/steps")]
    [Authorize(Roles = "User")]
    public class UserStepsController : BaseApiController
    {
        private readonly IStepService _stepService;

        public UserStepsController(IStepService stepService)
        {
            _stepService = stepService;
        }

        [HttpGet]
        public async Task<IActionResult> GetMySteps([FromQuery] int days = 7)
        {
            StepHistoryDto history = await _stepService.GetMyStepsAsync(days);
            return Ok(history);
        }

        [HttpPut]
        public async Task<IActionResult> SyncMySteps([FromBody] SyncStepsRequestDto dto)
        {
            await _stepService.SyncMyStepsAsync(dto);
            return Ok(new { Message = "Steps synced" });
        }
    }
}

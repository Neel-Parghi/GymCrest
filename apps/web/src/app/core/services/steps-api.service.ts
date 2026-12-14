import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONSTANTS } from '../constants/api-constants';
import { withoutGlobalLoading } from '../interceptors/loading.interceptor';
import { ApiResponse } from '../../shared/models/api-response.model';
import { StepHistoryDto, SyncStepsRequestDto } from '../../shared/models/steps.model';
import { BaseApiService } from './base-api.service';

@Injectable({ providedIn: 'root' })
export class StepsApiService extends BaseApiService {
  getMySteps(days: number): Observable<ApiResponse<StepHistoryDto>> {
    return this.get<ApiResponse<StepHistoryDto>>(API_CONSTANTS.USER.STEPS, { days }, withoutGlobalLoading());
  }

  syncMySteps(dto: SyncStepsRequestDto): Observable<ApiResponse<null>> {
    return this.put<ApiResponse<null>>(API_CONSTANTS.USER.STEPS, dto, withoutGlobalLoading());
  }
}

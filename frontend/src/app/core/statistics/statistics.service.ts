import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api.config';
import { UserStatistics } from './statistics.models';

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getMyStatistics(): Observable<UserStatistics> {
    return this.http.get<UserStatistics>(`${this.apiBaseUrl}/statistics/me`);
  }

  getPersonalBalance(): Observable<number> {
    return this.http.get<number>(`${this.apiBaseUrl}/point-transactions/balance`);
  }
}
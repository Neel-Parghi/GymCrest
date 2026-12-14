import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Health } from '@capgo/capacitor-health';
import { StepsApiService } from './steps-api.service';

/**
 * - `off`: nothing to show (website, and the member has never synced from the app)
 * - `unavailable`: Health Connect isn't on the phone (Android 13 and older need the Play Store app)
 * - `connect`: not allowed yet, show the connect button
 * - `denied`: refused; Health Connect won't ask again, so the member allows it in its settings
 */
export type StepsState = 'off' | 'loading' | 'unavailable' | 'connect' | 'denied' | 'ready' | 'error';

export interface StepDay {
  date: Date;
  steps: number;
}

const DAYS_SHOWN = 7;
export const HEALTH_CONNECT_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata';

/**
 * Daily steps. In the Android app they come from Health Connect, which combines the phone's own step sensor
 * with watches and bands whose apps sync to it (Samsung Health, Fitbit, Mi Fitness, Wear OS…), and are
 * uploaded to the server. On the website they are read back from the server.
 */
@Injectable({ providedIn: 'root' })
export class StepCounterService {
  readonly isNative = Capacitor.isNativePlatform();
  private readonly api = inject(StepsApiService);
  private resumeListening = false;
  /** What was last uploaded, so an unchanged refresh doesn't upload again */
  private lastUploaded = '';

  readonly state = signal<StepsState>(this.isNative ? 'loading' : 'off');
  /** Website only: when the app last sent steps */
  readonly syncedOn = signal<Date | null>(null);
  /** The last 7 days, oldest first; today is last */
  readonly days = signal<StepDay[]>([]);
  readonly today = computed(() => this.days().at(-1)?.steps ?? 0);

  /** Reads the latest numbers without asking for anything. Also re-runs whenever the app comes back to the front. */
  async refresh(): Promise<void> {
    if (!this.isNative) return this.loadFromServer();
    this.listenForResume();
    try {
      const { available } = await Health.isAvailable();
      if (!available) {
        this.state.set('unavailable');
        return;
      }
      const { readAuthorized } = await Health.checkAuthorization({ read: ['steps'] });
      if (!readAuthorized.includes('steps')) {
        // keep "denied" once the member has refused, so the card points to settings instead of a dead button
        if (this.state() !== 'denied') this.state.set('connect');
        return;
      }
      await this.load();
    } catch {
      this.state.set('error');
    }
  }

  /** Shows Health Connect's permission sheet. Call from a tap. */
  async connect(): Promise<void> {
    try {
      const { readAuthorized } = await Health.requestAuthorization({ read: ['steps'] });
      if (readAuthorized.includes('steps')) await this.load();
      else this.state.set('denied');
    } catch {
      this.state.set('error');
    }
  }

  openHealthConnect(): void {
    Health.openHealthConnectSettings().catch(() => undefined);
  }

  private async load(): Promise<void> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (DAYS_SHOWN - 1));

    // 24-hour buckets counted from local midnight, so each bucket is one calendar day here
    const { samples } = await Health.queryAggregated({
      dataType: 'steps',
      startDate: start.toISOString(),
      endDate: new Date().toISOString(),
      bucket: 'day',
      aggregation: 'sum'
    });

    const byDay = new Map(samples.map(s => [dayKey(new Date(s.startDate)), Math.round(s.value)]));
    const days: StepDay[] = [];
    for (let i = 0; i < DAYS_SHOWN; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      days.push({ date, steps: byDay.get(dayKey(date)) ?? 0 });
    }
    this.days.set(days);
    this.state.set('ready');
    this.upload(days);
  }

  /** Sends the days to the server in the background; a failed upload is retried on the next refresh */
  private upload(days: StepDay[]): void {
    const body = { days: days.map(d => ({ date: isoDay(d.date), steps: d.steps })) };
    const json = JSON.stringify(body);
    if (json === this.lastUploaded) return;
    this.lastUploaded = json;
    this.api.syncMySteps(body).subscribe({ error: () => (this.lastUploaded = '') });
  }

  /** Website: shows what the app synced; stays hidden for members who never used the app */
  private async loadFromServer(): Promise<void> {
    try {
      const { data } = await firstValueFrom(this.api.getMySteps(DAYS_SHOWN));
      if (!data?.lastSyncedOn) {
        this.state.set('off');
        return;
      }
      // the server may add tomorrow (time zone ahead of IST); the card shows the last 7 days up to today here
      const todayKey = isoDay(new Date());
      const days = data.days
        .filter(d => d.date <= todayKey)
        .slice(-DAYS_SHOWN)
        .map(d => ({ date: parseDay(d.date), steps: d.steps }));
      this.days.set(days);
      this.syncedOn.set(new Date(data.lastSyncedOn));
      this.state.set('ready');
    } catch {
      this.state.set('off');
    }
  }

  /** Steps keep counting while the app is in the background: refresh when it comes back */
  private listenForResume(): void {
    if (this.resumeListening) return;
    this.resumeListening = true;
    App.addListener('resume', () => this.refresh());
  }
}

/** "yyyy-MM-dd" in local time */
function isoDay(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

/** "yyyy-MM-dd" to local midnight */
function parseDay(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

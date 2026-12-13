import { Injectable, computed, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Health } from '@capgo/capacitor-health';

/**
 * - `off`: website, nothing to show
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
 * Daily steps from Health Connect (Android app only). Health Connect combines the phone's own step sensor
 * with watches and bands whose apps sync to it (Samsung Health, Fitbit, Mi Fitness, Wear OS…).
 */
@Injectable({ providedIn: 'root' })
export class StepCounterService {
  private readonly isNative = Capacitor.isNativePlatform();
  private resumeListening = false;

  readonly state = signal<StepsState>(this.isNative ? 'loading' : 'off');
  /** The last 7 days, oldest first; today is last */
  readonly days = signal<StepDay[]>([]);
  readonly today = computed(() => this.days().at(-1)?.steps ?? 0);

  /** Reads the latest numbers without asking for anything. Also re-runs whenever the app comes back to the front. */
  async refresh(): Promise<void> {
    if (!this.isNative) return;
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
  }

  /** Steps keep counting while the app is in the background: refresh when it comes back */
  private listenForResume(): void {
    if (this.resumeListening) return;
    this.resumeListening = true;
    App.addListener('resume', () => this.refresh());
  }
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { LocalNotificationSchema, LocalNotifications } from '@capacitor/local-notifications';
import { ReminderSettings } from '../models/user-settings.model';

/** What happened when reminders were applied on this device. */
export type ReminderResult = 'scheduled' | 'off' | 'blocked' | 'web';

const CHANNEL_ID = 'reminders';

// Id ranges per reminder type, so one type can be told apart from another
const GYM_ID = 1000;
const WATER_ID = 2000;
const PROTEIN_ID = 3000;

const GYM_MESSAGES = [
  'Your workout is waiting. Let’s go!',
  'Show up today, your future self will thank you.',
  'Time to train. Keep the streak alive!',
  'A quick session beats no session. See you at the gym!'
];

/**
 * Schedules gym, water and protein reminders as local notifications on the phone (Android app only).
 * The phone fires them itself every day, even offline; the server only stores the settings.
 */
@Injectable({ providedIn: 'root' })
export class ReminderService {
  private readonly router = inject(Router);
  private readonly isNative = Capacitor.isNativePlatform();
  private channelReady = false;

  /** Opens the matching screen when a reminder is tapped. Call once at startup. */
  init(): void {
    if (!this.isNative) return;
    LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
      const route = notification.extra?.route;
      if (typeof route === 'string') this.router.navigateByUrl(route);
    });
  }

  /** Replaces whatever is scheduled on this phone with these settings. */
  async apply(settings: ReminderSettings | null | undefined): Promise<ReminderResult> {
    if (!this.isNative) return 'web';

    await this.clear();
    const notifications = settings ? buildReminders(settings) : [];
    if (!notifications.length) return 'off';

    // Android 13+ asks once; after a refusal it has to be allowed in the phone's settings
    let { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') ({ display } = await LocalNotifications.requestPermissions());
    if (display !== 'granted') return 'blocked';

    if (!this.channelReady) {
      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Reminders',
        description: 'Gym, water and protein reminders',
        importance: 4,
        visibility: 1
      });
      this.channelReady = true;
    }
    await LocalNotifications.schedule({ notifications });
    return 'scheduled';
  }

  /** Removes every scheduled reminder, e.g. on logout. */
  async clear(): Promise<void> {
    if (!this.isNative) return;
    const { notifications } = await LocalNotifications.getPending();
    if (notifications.length) {
      await LocalNotifications.cancel({ notifications: notifications.map(n => ({ id: n.id })) });
    }
  }
}

function buildReminders(s: ReminderSettings): LocalNotificationSchema[] {
  const list: LocalNotificationSchema[] = [];

  if (s.gymEnabled) {
    const { hour, minute } = parseTime(s.gymTime);
    for (let day = 0; day < 7; day++) {
      if (!(s.gymDays & (1 << day))) continue;
      list.push(reminder(GYM_ID + day, 'Time to hit the gym 💪', GYM_MESSAGES[day % GYM_MESSAGES.length],
        // the plugin counts weekdays from 1 = Sunday
        { weekday: day + 1, hour, minute }, '/user/dashboard'));
    }
  }

  if (s.waterEnabled) {
    const start = toMinutes(s.waterStart);
    const end = toMinutes(s.waterEnd);
    const step = Math.max(1, s.waterIntervalHours) * 60;
    for (let t = start, i = 0; t <= end; t += step, i++) {
      list.push(reminder(WATER_ID + i, 'Drink some water 💧', 'Stay hydrated: have a glass now.',
        { hour: Math.floor(t / 60), minute: t % 60 }, '/user/dashboard'));
    }
  }

  if (s.proteinEnabled) {
    list.push(reminder(PROTEIN_ID, 'Protein shake time 🥤', 'Have your whey or protein meal and log it.',
      parseTime(s.proteinTime), '/user/diet-tracker'));
  }

  return list;
}

/** A notification that repeats whenever the clock matches `on` (daily, or weekly with a weekday). */
function reminder(id: number, title: string, body: string,
  on: { weekday?: number; hour: number; minute: number }, route: string): LocalNotificationSchema {
  return {
    id,
    title,
    body,
    channelId: CHANNEL_ID,
    schedule: { on, allowWhileIdle: true },
    // A few minutes late is fine for a reminder, and inexact alarms need no extra permission
    isExactNotification: false,
    extra: { route }
  };
}

function parseTime(value: string): { hour: number; minute: number } {
  const [hour, minute] = value.split(':').map(Number);
  return { hour: hour || 0, minute: minute || 0 };
}

function toMinutes(value: string): number {
  const { hour, minute } = parseTime(value);
  return hour * 60 + minute;
}

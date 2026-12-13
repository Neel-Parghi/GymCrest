import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { ToastrService } from 'ngx-toastr';
import { distinctUntilChanged, map } from 'rxjs';
import { ANDROID_APP } from '../constants/android-app';
import { ToastPayload } from '../../shared/components/app-toast/app-toast.component';
import { UserPreferences } from '../models/user-settings.model';
import { AuthApiService } from './auth-api.service';
import { ReminderService } from './reminder.service';
import { UserService } from './user.service';

interface GithubRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
}

/** Behaviour that only applies inside the Android app (Capacitor); everything is a no-op on the website. */
@Injectable({ providedIn: 'root' })
export class NativeAppService {
  private readonly toastr = inject(ToastrService);
  private readonly auth = inject(AuthApiService);
  private readonly userService = inject(UserService);
  private readonly reminders = inject(ReminderService);

  readonly isNative = Capacitor.isNativePlatform();

  init(): void {
    if (!this.isNative) return;

    // Android back button: go back in the app, or close it from the first screen
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) history.back();
      else App.exitApp();
    });

    this.checkForUpdate();
    this.syncReminders();
  }

  /**
   * Reminders are set in Settings (here or on the website), so pick up the saved ones on every launch
   * and login. Logging out removes them, so the next person on this phone doesn't get them.
   */
  private syncReminders(): void {
    this.reminders.init();
    this.auth.userProfile$.pipe(
      map(profile => (profile ? profile.id : null)),
      distinctUntilChanged()
    ).subscribe(userId => {
      if (!userId || this.auth.getUserRole() !== 'User') {
        this.reminders.clear().catch(() => undefined);
        return;
      }
      this.userService.getPreferences(true).subscribe(res => {
        const reminders = (res?.data as UserPreferences | null)?.reminders;
        // Offline or failed: keep what's already scheduled on the phone
        if (reminders) this.reminders.apply(reminders).catch(() => undefined);
      });
    });
  }

  /**
   * The APK is installed from the website, so nothing updates it automatically.
   * On launch, compare with the newest GitHub release and offer the download.
   */
  private async checkForUpdate(): Promise<void> {
    try {
      // fetch, not HttpClient: the auth interceptor would send the login token to GitHub
      const [{ version }, response] = await Promise.all([App.getInfo(), fetch(ANDROID_APP.releasesApi)]);
      if (!response.ok) return;
      const releases: GithubRelease[] = await response.json();
      const latest = releases.find(r => !r.draft && !r.prerelease && r.tag_name.startsWith(ANDROID_APP.tagPrefix));
      if (!latest) return;

      const latestVersion = latest.tag_name.slice(ANDROID_APP.tagPrefix.length);
      if (!isNewer(latestVersion, version)) return;

      this.toastr
        .info('Download and install it now.', `GymCrest ${latestVersion} is available`, {
          disableTimeOut: true,
          payload: { action: 'Update' } satisfies ToastPayload
        })
        // Update button or a tap on the toast. Links to other sites open in the phone's browser, which downloads the APK
        .onTap.subscribe(() => window.open(ANDROID_APP.downloadUrl, '_blank'));
    } catch {
      // Offline or GitHub rate limit: try again on the next launch
    }
  }
}

/** true when `a` is a higher x.y.z version than `b` */
function isNewer(a: string, b: string): boolean {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0;
  }
  return false;
}

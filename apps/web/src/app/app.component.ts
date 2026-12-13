import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { inject as injectAnalytics } from '@vercel/analytics';
import { NativeAppService } from './core/services/native-app.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  protected readonly title = signal('web');
  private readonly nativeApp = inject(NativeAppService);

  constructor() {
    // Initialize Vercel Analytics (browser only to avoid SSR issues).
    // Not in the Android app: its files are served from the phone, where Vercel's script doesn't exist.
    if (typeof window !== 'undefined' && !this.nativeApp.isNative) {
      injectAnalytics();
    }
    this.nativeApp.init();
  }
}

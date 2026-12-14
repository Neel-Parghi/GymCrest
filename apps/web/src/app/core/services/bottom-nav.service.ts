import { Injectable, signal } from '@angular/core';

/**
 * Lets a screen hide the member bottom nav (phones/tablets) while it shows a focused task,
 * such as a form with its own Back and Save buttons. Routes that are focus screens as a whole
 * (the live workout) are handled in the nav itself.
 */
@Injectable({ providedIn: 'root' })
export class BottomNavService {
  readonly focusMode = signal(false);
}

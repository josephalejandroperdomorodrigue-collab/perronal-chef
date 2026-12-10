import { Component, input } from '@angular/core';

export type IconName =
  | 'dashboard'
  | 'paw'
  | 'calculator'
  | 'bowl'
  | 'calendar'
  | 'chart'
  | 'book'
  | 'plus'
  | 'menu'
  | 'close'
  | 'arrow-right'
  | 'info'
  | 'shield'
  | 'check'
  | 'clock'
  | 'scale'
  | 'user'
  | 'logout'
  | 'edit'
  | 'trash'
  | 'arrow-left';

@Component({
  selector: 'pc-icon',
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @switch (name()) {
        @case ('dashboard') {
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        }
        @case ('paw') {
          <circle cx="7" cy="7.5" r="1.5" />
          <circle cx="12" cy="6" r="1.5" />
          <circle cx="17" cy="7.5" r="1.5" />
          <circle cx="19.5" cy="12" r="1.5" />
          <path d="M12 10.5c-2.6 0-5.2 2.2-5.2 4.7 0 1.8 1.4 3 3.1 3 1 0 1.4-.4 2.1-.4s1.1.4 2.1.4c1.7 0 3.1-1.2 3.1-3 0-2.5-2.6-4.7-5.2-4.7Z" />
        }
        @case ('calculator') {
          <rect x="4" y="2.5" width="16" height="19" rx="2.5" />
          <line x1="7.5" y1="6.5" x2="16.5" y2="6.5" />
          <circle cx="8.2" cy="11" r="0.8" />
          <circle cx="12" cy="11" r="0.8" />
          <circle cx="15.8" cy="11" r="0.8" />
          <circle cx="8.2" cy="15" r="0.8" />
          <circle cx="12" cy="15" r="0.8" />
          <circle cx="15.8" cy="15" r="0.8" />
          <line x1="8" y1="18.8" x2="16" y2="18.8" />
        }
        @case ('bowl') {
          <path d="M3.5 11h17" />
          <path d="M5 11l1.4 6.2A2.6 2.6 0 0 0 8.9 19h6.2a2.6 2.6 0 0 0 2.5-1.8L19 11" />
          <path d="M8.5 8.5c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5" />
        }
        @case ('calendar') {
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="8" y1="3" x2="8" y2="7" />
          <line x1="16" y1="3" x2="16" y2="7" />
          <line x1="8" y1="14" x2="8" y2="14" />
          <line x1="12" y1="14" x2="12" y2="14" />
          <line x1="16" y1="14" x2="16" y2="14" />
        }
        @case ('chart') {
          <path d="M3 20V4" />
          <path d="M3 20h18" />
          <polyline points="7 15 11 11 14 13 19 7" />
        }
        @case ('book') {
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        }
        @case ('plus') {
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        }
        @case ('menu') {
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        }
        @case ('close') {
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        }
        @case ('arrow-right') {
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        }
        @case ('info') {
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="11" x2="12" y2="16" />
          <line x1="12" y1="8" x2="12" y2="8" />
        }
        @case ('shield') {
          <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.1 7.5 9.5 4.3-1.4 7.5-5 7.5-9.5V6L12 3Z" />
          <path d="m9 12 2 2 4-4" />
        }
        @case ('check') {
          <polyline points="4 12 9 17 20 6" />
        }
        @case ('clock') {
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        }
        @case ('scale') {
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M8.5 9.5c.8-1.2 2-1.8 3.5-1.8s2.7.6 3.5 1.8" />
          <line x1="12" y1="10" x2="12" y2="15" />
          <line x1="9.5" y1="15" x2="14.5" y2="15" />
        }
        @case ('user') {
          <circle cx="12" cy="8" r="3.6" />
          <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
        }
        @case ('logout') {
          <path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15" />
          <path d="M10 8l-4 4 4 4" />
          <line x1="6" y1="12" x2="16" y2="12" />
        }
        @case ('edit') {
          <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
          <line x1="14.5" y1="7.5" x2="17.5" y2="10.5" />
        }
        @case ('trash') {
          <path d="M4 7h16" />
          <path d="M9 7V4.5h6V7" />
          <path d="M6 7l1 12.2A1.8 1.8 0 0 0 8.8 21h6.4a1.8 1.8 0 0 0 1.8-1.8L18 7" />
          <line x1="10" y1="11" x2="10" y2="17" />
          <line x1="14" y1="11" x2="14" y2="17" />
        }
        @case ('arrow-left') {
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 5 5 12 12 19" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input<IconName>('info');
  readonly size = input(20);
}

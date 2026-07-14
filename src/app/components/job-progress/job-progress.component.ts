import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

const STEP_LABELS: Record<string, string> = {
  queued: 'Queued',
  voice: 'Generating voiceover',
  footage: 'Fetching background footage',
  rendering: 'Rendering final video',
  done: 'Done',
  error: 'Error',
};

@Component({
  selector: 'app-job-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-wrap">
      <div class="bar-track">
        <div class="bar-fill" [style.width.%]="progress"></div>
      </div>
      <p class="step-label">{{ label }}</p>
      <p class="error" *ngIf="error">{{ error }}</p>
    </div>
  `,
  styles: [`
    .progress-wrap { width: 100%; max-width: 420px; margin: 24px auto; text-align: center; }
    .bar-track { height: 10px; border-radius: 6px; background: #23232b; overflow: hidden; }
    .bar-fill { height: 100%; background: linear-gradient(90deg,#7c5cff,#ff5ca8); transition: width .4s ease; }
    .step-label { margin-top: 10px; font-size: 14px; color: #b6b6c2; }
    .error { color: #ff6b6b; font-size: 13px; margin-top: 6px; }
  `],
})
export class JobProgressComponent {
  @Input() progress = 0;
  @Input() step = 'queued';
  @Input() error?: string;

  get label(): string {
    return STEP_LABELS[this.step] || this.step;
  }
}

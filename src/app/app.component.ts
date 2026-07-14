import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, interval, switchMap } from 'rxjs';

import { GenerateFormComponent, GenerateFormValue } from './components/generate-form/generate-form.component';
import { JobProgressComponent } from './components/job-progress/job-progress.component';
import { VideoPreviewComponent } from './components/video-preview/video-preview.component';
import { GeneratorService, JobStatus, ScriptResult } from './services/generator.service';
import { PostingGuardService } from './services/posting-guard.service';
import { SATISFYING_CATEGORIES } from './components/generate-form/generate-form.component';

type Stage = 'form' | 'script' | 'rendering' | 'done' | 'error';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GenerateFormComponent,
    JobProgressComponent,
    VideoPreviewComponent,
  ],
  template: `
    <main>
      <h1>AI Shorts Generator</h1>
      <p class="subtitle">Script → voice → footage → captions → 1080p short, in your browser.</p>

      <div class="frequency-banner" *ngIf="stage === 'form' && overSafeLimit">
        You've generated {{ todayCount }} videos today. Posting many
        identical-format AI videos in one day is one of the patterns YouTube's
        inauthentic content policy targets — consider spacing these out
        (roughly 1-2/day per channel is a safer pace).
      </div>

      <app-generate-form
        *ngIf="stage === 'form'"
        [loading]="scriptLoading"
        (generate)="onGenerateScript($event)"
      ></app-generate-form>

      <div class="script-review" *ngIf="stage === 'script' && scriptResult">
        <h2>{{ scriptResult.title }}</h2>
        <textarea [(ngModel)]="editedScript" rows="7"></textarea>
        <p class="keywords">Background footage: {{ categoryLabel }}</p>
        <div class="actions">
          <button class="btn ghost" (click)="stage = 'form'">Back</button>
          <button class="btn primary" (click)="confirmRender()">Render video</button>
        </div>
      </div>

      <app-job-progress
        *ngIf="stage === 'rendering' && jobStatus"
        [progress]="jobStatus.progress"
        [step]="jobStatus.step"
        [error]="jobStatus.error"
      ></app-job-progress>

      <app-video-preview
        *ngIf="stage === 'done' && jobId"
        [videoUrl]="downloadUrl"
        [fileName]="(scriptResult?.title || 'short') + '.mp4'"
        [metadata]="jobStatus?.metadata || null"
        (discard)="reset()"
      ></app-video-preview>

      <div class="error-box" *ngIf="stage === 'error'">
        <p>{{ errorMessage }}</p>
        <button class="btn ghost" (click)="reset()">Try again</button>
      </div>
    </main>
  `,
  styles: [`
    main { max-width: 480px; margin: 0 auto; padding: 48px 20px; text-align: center; }
    h1 { font-size: 26px; margin-bottom: 4px; }
    .subtitle { color: #9a9aa6; font-size: 14px; margin-bottom: 24px; }
    .frequency-banner {
      background: #2a2016; border: 1px solid #4a3a1f; color: #ffb86b;
      font-size: 12.5px; padding: 12px 14px; border-radius: 8px; margin-bottom: 20px; text-align: left; line-height: 1.5;
    }
    .script-review { display: flex; flex-direction: column; gap: 12px; text-align: left; }
    .script-review h2 { text-align: center; font-size: 18px; }
    textarea {
      background: #1a1a21; border: 1px solid #33333d; color: #f2f2f5;
      padding: 12px; border-radius: 8px; font-size: 14px; resize: vertical;
    }
    .keywords { font-size: 12px; color: #8a8a96; }
    .actions { display: flex; gap: 10px; justify-content: center; }
    .btn { padding: 12px 18px; border-radius: 8px; border: none; font-size: 14px; }
    .primary { background: linear-gradient(90deg,#7c5cff,#ff5ca8); color: #fff; font-weight: 600; }
    .ghost { background: transparent; border: 1px solid #3a3a45; color: #d0d0da; }
    .error-box { color: #ff6b6b; display: flex; flex-direction: column; gap: 12px; align-items: center; }
  `],
})
export class AppComponent implements OnDestroy {
  stage: Stage = 'form';
  scriptLoading = false;

  scriptResult: ScriptResult | null = null;
  editedScript = '';
  selectedVoice = 'en-US-AriaNeural';
  selectedCategory = '';

  jobId: string | null = null;
  jobStatus: JobStatus | null = null;
  downloadUrl = '';
  errorMessage = '';

  todayCount = 0;
  overSafeLimit = false;

  private pollSub?: Subscription;

  constructor(
    private generator: GeneratorService,
    private postingGuard: PostingGuardService
  ) {
    this.refreshGuardState();
  }

  get categoryLabel(): string {
    const found = SATISFYING_CATEGORIES.find((c) => c.value === this.selectedCategory);
    return found?.label || 'Random';
  }

  private refreshGuardState() {
    this.todayCount = this.postingGuard.getTodayCount();
    this.overSafeLimit = this.postingGuard.isOverSafeLimit();
  }

  onGenerateScript(form: GenerateFormValue) {
    this.scriptLoading = true;
    this.selectedVoice = form.voice;
    this.selectedCategory = form.category;
    this.generator.generateScript(form.topic, form.niche).subscribe({
      next: (result) => {
        // Bake the user's own hook/opinion into the narration if they gave
        // one — this field is optional, so leave the script untouched when
        // it's blank (fully auto-generated story).
        const take = form.yourTake?.trim();
        if (take) {
          result.script = `${result.script.trim()} ${take}`;
        }
        this.scriptResult = result;
        this.editedScript = result.script;
        this.scriptLoading = false;
        this.stage = 'script';
      },
      error: (err) => {
        this.scriptLoading = false;
        this.fail(err.error?.error || 'Failed to generate script.');
      },
    });
  }

  confirmRender() {
    if (!this.scriptResult) return;
    this.stage = 'rendering';
    this.generator
      .startRender({
        script: this.editedScript,
        keywords: this.scriptResult.keywords,
        voice: this.selectedVoice,
        title: this.scriptResult.title,
        category: this.selectedCategory,
        metadata: this.scriptResult.metadata || null,
      })
      .subscribe({
        next: ({ jobId }) => {
          this.jobId = jobId;
          this.downloadUrl = this.generator.getDownloadUrl(jobId);
          this.startPolling(jobId);
        },
        error: (err) => this.fail(err.error?.error || 'Failed to start render.'),
      });
  }

  private startPolling(jobId: string) {
    this.pollSub = interval(2000)
      .pipe(switchMap(() => this.generator.getStatus(jobId)))
      .subscribe({
        next: (status) => {
          this.jobStatus = status;
          if (status.status === 'done') {
            this.pollSub?.unsubscribe();
            this.postingGuard.recordRender();
            this.refreshGuardState();
            this.stage = 'done';
          } else if (status.status === 'error') {
            this.pollSub?.unsubscribe();
            this.fail(status.error || 'Rendering failed.');
          }
        },
        error: () => {
          this.pollSub?.unsubscribe();
          this.fail('Lost connection to the backend.');
        },
      });
  }

  // Wired to the video-preview "Cancel" button. Works the same whether the
  // user downloaded the video first or not: it tells the backend to delete
  // the temp render right now (DELETE /api/job/:jobId), then resets the UI
  // so they can start a new one. Since /api/download no longer auto-deletes,
  // clicking Download first and Cancel after works fine too.
  reset() {
    if (this.jobId) {
      this.generator.discardJob(this.jobId).subscribe();
    }
    this.pollSub?.unsubscribe();
    this.stage = 'form';
    this.scriptResult = null;
    this.editedScript = '';
    this.selectedCategory = '';
    this.jobId = null;
    this.jobStatus = null;
    this.downloadUrl = '';
    this.errorMessage = '';
    this.refreshGuardState();
  }

  private fail(message: string) {
    this.errorMessage = message;
    this.stage = 'error';
  }

  ngOnDestroy() {
    this.pollSub?.unsubscribe();
  }
}

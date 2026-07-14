import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VideoMetadata } from '../../services/generator.service';

@Component({
  selector: 'app-video-preview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="preview-wrap">
      <video [src]="videoUrl" controls playsinline class="video"></video>

      <label class="disclosure">
        <input type="checkbox" [(ngModel)]="confirmed" />
        <span>
          I'll turn on <strong>"Altered or synthetic content"</strong> for this
          video in YouTube Studio before publishing, and I've reviewed/edited
          the script myself.
        </span>
      </label>

      <div class="metadata" *ngIf="metadata">
        <div class="meta-block">
          <div class="meta-head">
            <h3>Suggested titles</h3>
          </div>
          <div class="meta-row" *ngFor="let t of metadata.titles">
            <span>{{ t }}</span>
            <button class="copy" (click)="copy(t)">Copy</button>
          </div>
        </div>

        <div class="meta-block">
          <div class="meta-head">
            <h3>Description</h3>
            <button class="copy" (click)="copy(metadata.description)">Copy</button>
          </div>
          <p class="meta-text">{{ metadata.description }}</p>
        </div>

        <div class="meta-block">
          <div class="meta-head">
            <h3>Tags</h3>
            <button class="copy" (click)="copy(metadata.tags.join(', '))">Copy</button>
          </div>
          <p class="meta-text">{{ metadata.tags?.join(', ') }}</p>
        </div>

        <div class="meta-block">
          <div class="meta-head">
            <h3>Hashtags</h3>
            <button class="copy" (click)="copy(metadata.hashtags.join(' '))">Copy</button>
          </div>
          <p class="meta-text">{{ metadata.hashtags?.join(' ') }}</p>
        </div>
      </div>
      <p class="meta-loading" *ngIf="!metadata">Generating title/description/hashtags…</p>

      <div class="actions">
        <a
          class="btn primary"
          [class.disabled]="!confirmed"
          [href]="confirmed ? videoUrl : null"
          [download]="confirmed ? fileName : null"
          (click)="!confirmed && $event.preventDefault()"
        >
          Download 1080p MP4
        </a>
        <button class="btn ghost" (click)="discard.emit()">Cancel</button>
      </div>
    </div>
  `,
  styles: [`
    .preview-wrap { display: flex; flex-direction: column; align-items: center; gap: 16px; margin: 24px auto; }
    .video { width: 100%; max-width: 320px; aspect-ratio: 9/16; border-radius: 14px; background: #000; }
    .disclosure {
      display: flex; gap: 10px; align-items: flex-start; max-width: 340px;
      font-size: 12.5px; color: #b6b6c2; text-align: left; line-height: 1.4;
    }
    .disclosure input { margin-top: 3px; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
    .btn { padding: 10px 18px; border-radius: 8px; border: none; font-size: 14px; text-decoration: none; }
    .primary { background: linear-gradient(90deg,#7c5cff,#ff5ca8); color: #fff; font-weight: 600; }
    .primary.disabled { opacity: 0.4; cursor: not-allowed; pointer-events: none; }
    .ghost { background: transparent; border: 1px solid #3a3a45; color: #d0d0da; }
    .metadata {
      width: 100%; max-width: 340px; display: flex; flex-direction: column; gap: 14px;
      background: #16161c; border: 1px solid #2a2a33; border-radius: 10px; padding: 14px; text-align: left;
    }
    .meta-block { display: flex; flex-direction: column; gap: 6px; }
    .meta-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .meta-head h3 { font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.04em; color: #9a9aa6; margin: 0; }
    .meta-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13.5px; color: #f2f2f5; }
    .meta-text { font-size: 13.5px; color: #f2f2f5; line-height: 1.5; margin: 0; white-space: pre-wrap; }
    .copy {
      flex-shrink: 0; background: #26262f; border: 1px solid #3a3a45; color: #d0d0da;
      font-size: 11.5px; padding: 4px 8px; border-radius: 6px; cursor: pointer;
    }
    .copy:hover { background: #303039; }
    .meta-loading { font-size: 12.5px; color: #8a8a96; }
  `],
})
export class VideoPreviewComponent {
  @Input() videoUrl = '';
  @Input() fileName = 'short.mp4';
  @Input() metadata: VideoMetadata | null = null;
  @Output() discard = new EventEmitter<void>();

  confirmed = false;

  copy(text: string) {
    navigator.clipboard?.writeText(text);
  }
}

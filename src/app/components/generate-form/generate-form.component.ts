import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface GenerateFormValue {
  topic: string;
  niche: string;
  voice: string;
  yourTake: string;
  category: string;
}

// Keep these ids in sync with backend/src/services/satisfyingCategories.js
export const SATISFYING_CATEGORIES = [
  { value: 'hammer-slime', label: 'Hammer Smashing Slime' },
  { value: 'hydraulic-press', label: 'Hydraulic Press Crush' },
  { value: 'soap-cutting', label: 'Soap Cutting' },
  { value: 'kinetic-sand', label: 'Kinetic Sand Cutting' },
  { value: 'bottle-flip', label: 'Water Bottle Flip' },
  { value: 'ice-crushing', label: 'Ice Crushing' },
  { value: 'fruit-slicing', label: 'Perfect Fruit Slicing' },
  { value: 'paint-mixing', label: 'Paint Mixing Swirl' },
  { value: 'pressure-washing', label: 'Pressure Washing' },
  { value: 'balloon-popping', label: 'Balloon Popping' },
  { value: 'bubble-wrap', label: 'Bubble Wrap Popping' },
  { value: 'foam-pit', label: 'Foam Party Pit' },
  { value: 'rock-candy', label: 'Rock Candy Crushing' },
  { value: 'honeycomb-crush', label: 'Honeycomb Crush' },
  { value: 'cake-cutting', label: 'Perfect Cake Cutting' },
  { value: 'rug-cleaning', label: 'Rug Deep Cleaning' },
  { value: 'restoration', label: 'Antique Restoration' },
  { value: 'soap-carving', label: 'Soap Carving Art' },
  { value: 'chalk-crumble', label: 'Chalk Crumbling' },
  { value: 'slime-asmr', label: 'Slime ASMR Mixing' },
  { value: 'cooking-asmr', label: 'Cooking ASMR' },
];

const VOICES = [
  { value: 'en-US-AndrewNeural', label: 'Andrew (US Male — Deep & Professional)' },
  { value: 'en-US-EricNeural', label: 'Eric (US Male — Young & Energetic)' },
  { value: 'en-US-AriaNeural', label: 'Aria (US Female)' },
  { value: 'en-US-GuyNeural', label: 'Guy (US Male)' },
  { value: 'en-US-JennyNeural', label: 'Jenny (US Female)' },
  { value: 'en-US-ChristopherNeural', label: 'Christopher (US Male)' },
  // New voices — kept alongside the originals, nothing above was removed.
  { value: 'en-US-AvaNeural', label: 'Ava (US Female — Natural & Friendly)' }
];

// The story's genre/category. This now strictly controls what the script
// is ABOUT (see backend/src/services/gemini.js) — not just a vague "vibe".
const NICHES = [
  'History',
  'Mystery',
  'True Crime',
  'Psychology Facts',
  'Science / Weird Facts',
  'Motivational',
  'Horror / Creepy',
];

@Component({
  selector: 'app-generate-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="form">
      <label>
        Topic (optional — leave blank and I'll pick one for you)
        <input
          type="text"
          [(ngModel)]="topic"
          placeholder="e.g. why we procrastinate"
        />
      </label>

      <label>
        Story category <span class="hint-inline">(the script will always stay on this topic)</span>
        <select [(ngModel)]="niche">
          <option *ngFor="let n of niches" [value]="n">{{ n }}</option>
        </select>
      </label>

      <label>
        Voice
        <select [(ngModel)]="voice">
          <option *ngFor="let v of voices" [value]="v.value">{{ v.label }}</option>
        </select>
      </label>

      <label>
        Satisfying video type <span class="required">(required — this is what plays in the background)</span>
        <select [(ngModel)]="category">
          <option value="" disabled>Choose one…</option>
          <option *ngFor="let c of categories" [value]="c.value">{{ c.label }}</option>
        </select>
      </label>

      <label>
        Your take / hook <span class="optional">(optional — adds your own line to the script; leave blank to keep it fully automatic)</span>
        <textarea
          [(ngModel)]="yourTake"
          rows="2"
          placeholder="e.g. This one genuinely surprised me — most people get this backwards."
        ></textarea>
        <span class="hint">
          If you add a line here, it gets woven into the narration so the
          video includes a bit of your own wording. Totally optional —
          leave it blank and the script stays 100% auto-generated.
        </span>
      </label>

      <button class="btn primary" (click)="submit()" [disabled]="loading || !canSubmit()">
        {{ loading ? 'Writing script…' : 'Generate script' }}
      </button>
    </div>
  `,
  styles: [`
    .form { display: flex; flex-direction: column; gap: 16px; max-width: 420px; margin: 0 auto; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #b6b6c2; }
    input, select, textarea {
      background: #1a1a21; border: 1px solid #33333d; color: #f2f2f5;
      padding: 10px 12px; border-radius: 8px; font-size: 14px; font-family: inherit; resize: vertical;
    }
    .required { color: #ff9f5a; font-weight: 500; }
    .optional { color: #7a7a86; font-weight: 500; }
    .hint { font-size: 11px; color: #7a7a86; line-height: 1.4; }
    .hint-inline { font-size: 11px; color: #7a7a86; font-weight: 400; }
    .btn { padding: 12px 18px; border-radius: 8px; border: none; font-size: 14px; }
    .primary { background: linear-gradient(90deg,#7c5cff,#ff5ca8); color: #fff; font-weight: 600; }
    .primary:disabled { opacity: 0.6; cursor: not-allowed; }
  `],
})
export class GenerateFormComponent {
  @Output() generate = new EventEmitter<GenerateFormValue>();
  @Input() loading = false;

  voices = VOICES;
  niches = NICHES;
  categories = SATISFYING_CATEGORIES;

  topic = '';
  niche = NICHES[0];
  voice = VOICES[0].value;
  yourTake = '';
  category = '';

  canSubmit(): boolean {
    return !!this.category;
  }

  submit() {
    if (!this.canSubmit()) return;
    this.generate.emit({
      topic: this.topic,
      niche: this.niche,
      voice: this.voice,
      yourTake: this.yourTake.trim(),
      category: this.category,
    });
  }
}

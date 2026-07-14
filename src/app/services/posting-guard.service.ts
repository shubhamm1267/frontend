import { Injectable } from '@angular/core';

const STORAGE_KEY = 'ai-shorts-daily-count';
const SAFE_DAILY_LIMIT = 2;

interface DailyRecord {
  date: string; // YYYY-MM-DD
  count: number;
}

/**
 * Tracks how many videos have been rendered today (per browser) so the UI
 * can warn before the user drifts into "mass-produced, identical-format"
 * posting territory that risks YouTube's inauthentic content policy.
 * This is a soft, local nudge only — it does not block rendering.
 */
@Injectable({ providedIn: 'root' })
export class PostingGuardService {
  private todayKey(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private read(): DailyRecord {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { date: this.todayKey(), count: 0 };
    try {
      const parsed: DailyRecord = JSON.parse(raw);
      return parsed.date === this.todayKey() ? parsed : { date: this.todayKey(), count: 0 };
    } catch {
      return { date: this.todayKey(), count: 0 };
    }
  }

  getTodayCount(): number {
    return this.read().count;
  }

  isOverSafeLimit(): boolean {
    return this.read().count >= SAFE_DAILY_LIMIT;
  }

  recordRender(): void {
    const record = this.read();
    record.count += 1;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  }

  get limit(): number {
    return SAFE_DAILY_LIMIT;
  }
}

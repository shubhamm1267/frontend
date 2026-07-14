import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface VideoMetadata {
  titles: string[];
  description: string;
  tags: string[];
  hashtags: string[];
}

export interface ScriptResult {
  title: string;
  script: string;
  keywords: string[];
  metadata?: VideoMetadata | null;
}

export interface JobStatus {
  id: string;
  status: 'queued' | 'processing' | 'done' | 'error' | 'deleted';
  step: string;
  progress: number;
  title?: string;
  duration?: number;
  error?: string;
  metadata?: VideoMetadata | null;
}

const API_BASE = 'https://ai-shorts-backend-o06a.onrender.com/api';

@Injectable({ providedIn: 'root' })
export class GeneratorService {
  constructor(private http: HttpClient) {}

  generateScript(topic: string, niche: string): Observable<ScriptResult> {
    return this.http.post<ScriptResult>(`${API_BASE}/script`, { topic, niche });
  }

  startRender(payload: {
    script: string;
    keywords: string[];
    voice: string;
    title: string;
    category: string;
    metadata?: VideoMetadata | null;
  }): Observable<{ jobId: string }> {
    return this.http.post<{ jobId: string }>(`${API_BASE}/generate`, payload);
  }

  getStatus(jobId: string): Observable<JobStatus> {
    return this.http.get<JobStatus>(`${API_BASE}/status/${jobId}`);
  }

  getDownloadUrl(jobId: string): string {
    return `${API_BASE}/download/${jobId}`;
  }

  discardJob(jobId: string): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`${API_BASE}/job/${jobId}`);
  }
}

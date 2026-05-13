import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface KhavdaLayerRef {
  gisId: number;
  name: string;
}

export type KhavdaActionType = 'ADD_LAYER' | 'CLOSE_LAYER';

export interface KhavdaAction {
  type: KhavdaActionType;
  gisId: number;
}

export interface KhavdaChatRequest {
  message: string;
  layers: KhavdaLayerRef[];
  openLayerGisIds: number[];
}

export interface KhavdaChatResponse {
  actions: KhavdaAction[];
  assistantText?: string;
}

@Injectable({ providedIn: 'root' })
export class KhavdaLlmService {
  private token: string | null = null;

  constructor(private http: HttpClient) {}

  private getAccessToken() {
    this.token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', this.token || '');
  }

  chat(request: KhavdaChatRequest): Observable<KhavdaChatResponse> {
    return this.http.post<KhavdaChatResponse>(
      `${environment.baseUrl}/api/khavda/chat`,
      request,
      { headers: this.getAccessToken(), withCredentials: true },
    );
  }
}

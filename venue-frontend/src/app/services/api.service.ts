import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Venue, EventItem, Speaker, Session, Registration } from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api';

  // Generic helpers used by every entity
  list<T>(path: string, params: Record<string, any> = {}): Observable<T[]> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '') p = p.set(k, v);
    });
    return this.http.get<T[]>(`${this.base}/${path}`, { params: p });
  }
  get<T>(path: string, id: number) { return this.http.get<T>(`${this.base}/${path}/${id}`); }
  create<T>(path: string, body: T) { return this.http.post<T>(`${this.base}/${path}`, body); }
  update<T>(path: string, id: number, body: T) { return this.http.put<T>(`${this.base}/${path}/${id}`, body); }
  remove(path: string, id: number) { return this.http.delete<void>(`${this.base}/${path}/${id}`); }

  // Extra endpoints
  upcomingEvents() { return this.http.get<EventItem[]>(`${this.base}/events/upcoming`); }
  cancelRegistration(id: number) { return this.http.put<Registration>(`${this.base}/registrations/${id}/cancel`, {}); }
}
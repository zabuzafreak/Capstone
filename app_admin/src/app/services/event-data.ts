import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Event, TournamentOverview, TournamentRound, TournamentMatch } from '../models/event';

@Injectable({
  providedIn: 'root'
})
export class EventDataService {
  private url = 'http://localhost:3000/api/events';

  constructor(private http: HttpClient) {}

  getEvents(): Observable<Event[]> {
    return this.http.get<Event[]>(this.url);
  }

  getEvent(eventCode: string): Observable<Event> {
    return this.http.get<Event>(`${this.url}/${eventCode}`);
  }

  addEvent(formData: Event): Observable<Event> {
    return this.http.post<Event>(this.url, formData);
  }

  updateEvent(eventCode: string, formData: Event): Observable<Event> {
    return this.http.put<Event>(`${this.url}/${eventCode}`, formData);
  }

  registerForEvent(eventCode: string): Observable<any> {
    return this.http.post(`${this.url}/${eventCode}/register`, {});
  }

  getTournamentOverview(eventCode: string): Observable<TournamentOverview> {
    return this.http.get<TournamentOverview>(`${this.url}/${eventCode}/standings`);
  }

  createRound(eventCode: string): Observable<TournamentRound> {
    return this.http.post<TournamentRound>(`${this.url}/${eventCode}/rounds`, {});
  }

  reportMatchResult(eventCode: string, matchId: string, result: { winner?: string; isDraw: boolean }): Observable<TournamentMatch> {
    return this.http.post<TournamentMatch>(`${this.url}/${eventCode}/matches/${matchId}/result`, result);
  }
}

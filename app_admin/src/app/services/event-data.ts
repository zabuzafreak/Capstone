import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Event } from '../models/event';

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
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Event } from '../models/event';
import { EventCard } from '../event-card/event-card';
import { EventDataService } from '../services/event-data';

@Component({
  selector: 'app-event-listing',
  standalone: true,
  imports: [CommonModule, EventCard, RouterLink],
  templateUrl: './event-listing.html',
  styleUrl: './event-listing.css'
})
export class EventListing implements OnInit {
  events: Event[] = [];
  message: string = '';

  constructor(private eventDataService: EventDataService) {}

  private getEvents(): void {
    this.eventDataService.getEvents().subscribe({
      next: (value: Event[]) => {
        this.events = value;
        if (!this.events.length) {
          this.message = 'No events available.';
        }
      },
      error: (err: any) => {
        console.error('Error fetching events', err);
        this.message = 'Could not load events.';
      }
    });
  }

  ngOnInit(): void {
    this.getEvents();
  }

  register(eventCode: string): void {
    this.eventDataService.registerForEvent(eventCode).subscribe({
      next: () => {
        this.message = 'Registration successful.';
        this.getEvents();
      },
      error: (err: any) => {
        console.error('Error registering for event', err);
        this.message = err.error?.message || 'Could not register for event.';
      }
    });
  }
}

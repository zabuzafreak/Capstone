import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventDataService } from '../services/event-data';
import { Event } from '../models/event';

@Component({
  selector: 'app-edit-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './edit-event.html',
  styleUrl: './edit-event.css'
})
export class EditEvent implements OnInit {
  editForm!: FormGroup;
  submitted = false;
  eventCode = '';

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventDataService
  ) {}

  ngOnInit(): void {
    this.editForm = this.formBuilder.group({
      eventCode: ['', Validators.required],
      name: ['', Validators.required],
      game: ['', Validators.required],
      format: ['', Validators.required],
      startDate: ['', Validators.required],
      startTime: ['', Validators.required],
      location: ['', Validators.required],
      playerCap: [''],
      status: ['', Validators.required],
      description: ['', Validators.required]
    });

    this.eventCode = this.route.snapshot.paramMap.get('eventCode') || '';
    if (this.eventCode) {
      this.eventService.getEvent(this.eventCode).subscribe({
        next: (event: Event) => {
          this.editForm.patchValue({
            ...event,
            startDate: event.startDate ? event.startDate.substring(0, 10) : ''
          });
        },
        error: (error: any) => console.log('Error: ' + error)
      });
    }
  }

  public onSubmit(): void {
    this.submitted = true;
    if (this.editForm.valid) {
      this.eventService.updateEvent(this.eventCode, this.editForm.value).subscribe({
        next: () => this.router.navigate(['']),
        error: (error: any) => console.log('Error: ' + error)
      });
    }
  }
}

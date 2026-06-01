import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EventDataService } from '../services/event-data';

@Component({
  selector: 'app-add-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './add-event.html',
  styleUrl: './add-event.css'
})
export class AddEvent implements OnInit {
  addForm!: FormGroup;
  submitted = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private eventService: EventDataService
  ) {}

  ngOnInit(): void {
    this.addForm = this.formBuilder.group({
      eventCode: ['', Validators.required],
      name: ['', Validators.required],
      game: ['', Validators.required],
      format: ['', Validators.required],
      startDate: ['', Validators.required],
      startTime: ['', Validators.required],
      location: ['', Validators.required],
      playerCap: [''],
      status: ['draft', Validators.required],
      description: ['', Validators.required]
    });
  }

  public onSubmit(): void {
    this.submitted = true;
    if (this.addForm.valid) {
      this.eventService.addEvent(this.addForm.value).subscribe({
        next: () => this.router.navigate(['']),
        error: (error: any) => console.log('Error: ' + error)
      });
    }
  }
}

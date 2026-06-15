import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthenticationService } from '../authentication.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  user: any;
  message = '';

  constructor(public authService: AuthenticationService) {}

  ngOnInit(): void {
    this.authService.me().subscribe({
      next: (res: any) => {
        this.user = res.user;
      },
      error: (err) => {
        console.error('Could not load profile', err);
        this.message = err.error?.message || 'Could not load profile.';
      }
    });
  }
}

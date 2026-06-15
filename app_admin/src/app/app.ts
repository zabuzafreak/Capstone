import { Component } from '@angular/core';
import { RouterOutlet, Router, RouterLink } from '@angular/router';
import { AuthenticationService } from './authentication.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'DCGO Wednesdays Organizer Tools';

  constructor(
    public authService: AuthenticationService,
    private router: Router
  ) {}

  get showOrganizerChrome(): boolean {
    const organizerRoutes = ['/events', '/add-event', '/manage-event', '/edit-event'];

    return this.authService.hasRole(['organizer', 'admin']) &&
      organizerRoutes.some((route) => this.router.url.startsWith(route));
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

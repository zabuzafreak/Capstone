import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventDataService } from '../services/event-data';
import { TournamentMatch, TournamentOverview, TournamentRound } from '../models/event';

@Component({
  selector: 'app-manage-event',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './manage-event.html',
  styleUrl: './manage-event.css'
})
export class ManageEvent implements OnInit {
  eventCode = '';
  overview?: TournamentOverview;
  message = '';
  resultSelections: Record<string, string> = {};

  constructor(
    private route: ActivatedRoute,
    private eventDataService: EventDataService
  ) {}

  ngOnInit(): void {
    this.eventCode = this.route.snapshot.paramMap.get('eventCode') || '';
    this.loadOverview();
  }

  get activeRound(): TournamentRound | undefined {
    return this.overview?.rounds.find((round) => round.status === 'active');
  }

  get canCreateRound(): boolean {
    if (!this.overview) {
      return false;
    }

    return !this.activeRound || this.activeRound.matches.every((match) => match.status === 'completed');
  }

  loadOverview(): void {
    this.message = '';

    this.eventDataService.getTournamentOverview(this.eventCode).subscribe({
      next: (overview) => {
        this.overview = overview;
        this.resultSelections = {};
      },
      error: (err) => {
        console.error('Could not load tournament overview', err);
        this.message = err.error?.message || 'Could not load tournament overview.';
      }
    });
  }

  createRound(): void {
    this.message = '';

    this.eventDataService.createRound(this.eventCode).subscribe({
      next: () => {
        this.message = 'Next round created.';
        this.loadOverview();
      },
      error: (err) => {
        console.error('Could not create round', err);
        this.message = err.error?.message || 'Could not create round.';
      }
    });
  }

  reportMatch(match: TournamentMatch): void {
    const selectedResult = this.resultSelections[match._id];

    if (!selectedResult) {
      this.message = 'Select a result before submitting.';
      return;
    }

    const result = selectedResult === 'draw'
      ? { isDraw: true }
      : { isDraw: false, winner: selectedResult };

    this.eventDataService.reportMatchResult(this.eventCode, match._id, result).subscribe({
      next: () => {
        this.message = 'Match result saved.';
        this.loadOverview();
      },
      error: (err) => {
        console.error('Could not report match result', err);
        this.message = err.error?.message || 'Could not report match result.';
      }
    });
  }

  playerName(player: any): string {
    return player?.displayName || player?.email || 'Unknown Player';
  }
}

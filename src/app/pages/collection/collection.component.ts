import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SpotService } from '../../core/services/spot.service';
import { AuthService } from '../../core/services/auth.service';
import { Spot, PageResponse } from '../../models/spot.model';

@Component({
  selector: 'app-collection',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './collection.component.html'
})
export class CollectionComponent implements OnInit {
  private spotService = inject(SpotService);
  auth = inject(AuthService);

  spots = signal<Spot[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  deletingId = signal<string | null>(null);
  selectedSpot = signal<Spot | null>(null);

  readonly pageSize = 12;

  ngOnInit(): void {
    this.loadSpots();
  }

  loadSpots(page = 0): void {
    this.loading.set(true);
    this.spotService.getMySpots(page, this.pageSize).subscribe({
      next: (res: PageResponse<Spot>) => {
        this.spots.set(res.content);
        this.page.set(res.number);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load collection.');
        this.loading.set(false);
      }
    });
  }

  deleteSpot(spot: Spot): void {
    if (!confirm(`Remove "${spot.registration || spot.icao24}" from your collection?`)) return;
    this.deletingId.set(spot.id);
    this.spotService.deleteSpot(spot.id).subscribe({
      next: () => {
        this.spots.update(s => s.filter(x => x.id !== spot.id));
        this.totalElements.update(n => n - 1);
        this.deletingId.set(null);
        if (this.selectedSpot()?.id === spot.id) this.selectedSpot.set(null);
      },
      error: () => this.deletingId.set(null)
    });
  }

  formatAlt(m: number | null): string {
    if (m == null) return '—';
    return `${Math.round(m * 3.28084).toLocaleString()} ft`;
  }

  formatSpeed(ms: number | null): string {
    if (ms == null) return '—';
    return `${Math.round(ms * 1.94384)} kts`;
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  prevPage(): void { if (this.page() > 0) this.loadSpots(this.page() - 1); }
  nextPage(): void { if (this.page() < this.totalPages() - 1) this.loadSpots(this.page() + 1); }
}

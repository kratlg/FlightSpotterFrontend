import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SpotService } from '../../core/services/spot.service';
import { Spot, PageResponse } from '../../models/spot.model';

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './community.component.html'
})
export class CommunityComponent implements OnInit {
  private spotService = inject(SpotService);

  spots = signal<Spot[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  selectedSpot = signal<Spot | null>(null);

  readonly pageSize = 15;

  ngOnInit(): void {
    this.loadFeed();
  }

  loadFeed(page = 0): void {
    this.loading.set(true);
    this.spotService.getFeed(page, this.pageSize).subscribe({
      next: (res: PageResponse<Spot>) => {
        this.spots.set(res.content);
        this.page.set(res.number);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Feed yüklenemedi.');
        this.loading.set(false);
      }
    });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatAlt(m: number | null): string {
    if (m == null) return '—';
    return `${Math.round(m * 3.28084).toLocaleString()} ft`;
  }

  prevPage(): void { if (this.page() > 0) this.loadFeed(this.page() - 1); }
  nextPage(): void { if (this.page() < this.totalPages() - 1) this.loadFeed(this.page() + 1); }

  copyProfileLink(userId: string): void {
    const url = `${window.location.origin}/profile/${userId}`;
    navigator.clipboard.writeText(url);
  }
}

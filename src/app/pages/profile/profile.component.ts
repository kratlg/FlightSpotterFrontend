import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { SpotService } from '../../core/services/spot.service';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { Spot, PageResponse } from '../../models/spot.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private spotService = inject(SpotService);
  private userService = inject(UserService);
  auth = inject(AuthService);

  user = signal<User | null>(null);
  spots = signal<Spot[]>([]);
  selectedSpot = signal<Spot | null>(null);
  loading = signal(true);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  linkCopied = signal(false);

  readonly pageSize = 12;

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const userId = params['userId'];
      this.loadProfile(userId);
    });
  }

  loadProfile(userId: string): void {
    this.loading.set(true);
    this.userService.getUserById(userId).subscribe({
      next: (user) => {
        this.user.set(user);
        this.loadSpots(userId, 0);
      },
      error: () => this.loading.set(false)
    });
  }

  loadSpots(userId: string, page: number): void {
    this.spotService.getUserSpots(userId, page, this.pageSize).subscribe({
      next: (res: PageResponse<Spot>) => {
        this.spots.set(res.content);
        this.page.set(res.number);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  prevPage(): void {
    const u = this.user();
    if (u && this.page() > 0) this.loadSpots(u.id, this.page() - 1);
  }

  nextPage(): void {
    const u = this.user();
    if (u && this.page() < this.totalPages() - 1) this.loadSpots(u.id, this.page() + 1);
  }

  isOwnProfile(): boolean {
    return this.auth.currentUser()?.userId === this.user()?.id;
  }

  shareProfile(): void {
    navigator.clipboard.writeText(window.location.href);
    this.linkCopied.set(true);
    setTimeout(() => this.linkCopied.set(false), 2000);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatAlt(m: number | null): string {
    if (m == null) return '—';
    return `${Math.round(m * 3.28084).toLocaleString()} ft`;
  }
}

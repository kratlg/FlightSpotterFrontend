import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SpotService } from '../../core/services/spot.service';
import { CommentService } from '../../core/services/comment.service';
import { AuthService } from '../../core/services/auth.service';
import { Spot, PageResponse } from '../../models/spot.model';
import { Comment } from '../../models/comment.model';

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './community.component.html'
})
export class CommunityComponent implements OnInit {
  private spotService = inject(SpotService);
  private commentService = inject(CommentService);
  auth = inject(AuthService);

  spots = signal<Spot[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  selectedSpot = signal<Spot | null>(null);
  comments = signal<Comment[]>([]);
  commentsLoading = signal(false);
  newComment = signal('');
  submitting = signal(false);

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

  openSpot(spot: Spot): void {
    this.selectedSpot.set(spot);
    this.newComment.set('');
    this.loadComments(spot.id);
  }

  closeSpot(): void {
    this.selectedSpot.set(null);
    this.comments.set([]);
    this.newComment.set('');
  }

  loadComments(spotId: string): void {
    this.commentsLoading.set(true);
    this.commentService.getComments(spotId).subscribe({
      next: (comments) => {
        this.comments.set(comments);
        this.commentsLoading.set(false);
      },
      error: () => this.commentsLoading.set(false)
    });
  }

  submitComment(): void {
    const spot = this.selectedSpot();
    const content = this.newComment().trim();
    if (!spot || !content || this.submitting()) return;

    this.submitting.set(true);
    this.commentService.addComment(spot.id, { content }).subscribe({
      next: (comment) => {
        this.comments.update(list => [...list, comment]);
        this.newComment.set('');
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false)
    });
  }

  deleteComment(commentId: string): void {
    const spot = this.selectedSpot();
    if (!spot) return;
    this.commentService.deleteComment(spot.id, commentId).subscribe({
      next: () => {
        this.comments.update(list => list.filter(c => c.id !== commentId));
      }
    });
  }

  isOwnComment(comment: Comment): boolean {
    return this.auth.currentUser()?.userId === comment.userId;
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  formatCommentTime(iso: string): string {
    return new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  formatAlt(m: number | null): string {
    if (m == null) return '—';
    return `${Math.round(m * 3.28084).toLocaleString()} ft`;
  }

  prevPage(): void { if (this.page() > 0) this.loadFeed(this.page() - 1); }
  nextPage(): void { if (this.page() < this.totalPages() - 1) this.loadFeed(this.page() + 1); }

  copyProfileLink(userId: string): void {
    navigator.clipboard.writeText(`${window.location.origin}/profile/${userId}`);
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Comment, CommentRequest } from '../../models/comment.model';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private http = inject(HttpClient);

  getComments(spotId: string): Observable<Comment[]> {
    return this.http.get<any>(`/api/spots/${spotId}/comments`)
      .pipe(map(r => r.data));
  }

  addComment(spotId: string, request: CommentRequest): Observable<Comment> {
    return this.http.post<any>(`/api/spots/${spotId}/comments`, request)
      .pipe(map(r => r.data));
  }

  deleteComment(spotId: string, commentId: string): Observable<void> {
    return this.http.delete<any>(`/api/spots/${spotId}/comments/${commentId}`)
      .pipe(map(() => void 0));
  }
}

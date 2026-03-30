import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private http = inject(HttpClient);

  getFavorites(): Observable<string[]> {
    return this.http.get<any>('/api/favorites').pipe(map(r => r.data));
  }

  addFavorite(icao24: string): Observable<void> {
    return this.http.post<any>(`/api/favorites/${icao24}`, {}).pipe(map(() => void 0));
  }

  removeFavorite(icao24: string): Observable<void> {
    return this.http.delete<any>(`/api/favorites/${icao24}`).pipe(map(() => void 0));
  }
}

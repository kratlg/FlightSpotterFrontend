import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Spot, SpotRequest, PageResponse } from '../../models/spot.model';
import { environment } from '../../../environments/environment';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class SpotService {
  constructor(private http: HttpClient) {}

  createSpot(request: SpotRequest, image: File): Observable<Spot> {
    const formData = new FormData();
    const blob = new Blob([JSON.stringify(request)], { type: 'application/json' });
    formData.append('data', blob);
    formData.append('image', image);
    return this.http.post<ApiResponse<Spot>>(`${environment.apiUrl}/spots`, formData)
      .pipe(map(r => r.data));
  }

  getFeed(page = 0, size = 15): Observable<PageResponse<Spot>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Spot>>>(`${environment.apiUrl}/spots/feed`, { params })
      .pipe(map(r => r.data));
  }

  getMySpots(page = 0, size = 12): Observable<PageResponse<Spot>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Spot>>>(`${environment.apiUrl}/spots/my`, { params })
      .pipe(map(r => r.data));
  }

  getUserSpots(userId: string, page = 0, size = 12): Observable<PageResponse<Spot>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Spot>>>(`${environment.apiUrl}/spots/user/${userId}`, { params })
      .pipe(map(r => r.data));
  }

  deleteSpot(spotId: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiUrl}/spots/${spotId}`)
      .pipe(map(() => void 0));
  }
}

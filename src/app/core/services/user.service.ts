import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User } from '../../models/user.model';
import { environment } from '../../../environments/environment';

interface ApiResponse<T> { success: boolean; message: string; data: T; }

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}

  getUserById(id: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${environment.apiUrl}/users/${id}`)
      .pipe(map(r => r.data));
  }

  getUserByUsername(username: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${environment.apiUrl}/users/by-username/${username}`)
      .pipe(map(r => r.data));
  }
}

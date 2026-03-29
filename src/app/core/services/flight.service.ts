import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Flight, AircraftDetail } from '../../models/flight.model';
import { environment } from '../../../environments/environment';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class FlightService {
  constructor(private http: HttpClient) {}

  getLiveFlights(): Observable<Flight[]> {
    return this.http.get<ApiResponse<Flight[]>>(`${environment.apiUrl}/flights`)
      .pipe(map(r => r.data));
  }

  getFlightsByBounds(minLat: number, maxLat: number, minLon: number, maxLon: number): Observable<Flight[]> {
    const params = new HttpParams()
      .set('minLat', minLat)
      .set('maxLat', maxLat)
      .set('minLon', minLon)
      .set('maxLon', maxLon);
    return this.http.get<ApiResponse<Flight[]>>(`${environment.apiUrl}/flights/bounds`, { params })
      .pipe(map(r => r.data));
  }

  getAircraftDetail(icao24: string, callsign?: string): Observable<AircraftDetail> {
    const params = callsign?.trim() ? new HttpParams().set('callsign', callsign.trim()) : undefined;
    return this.http.get<ApiResponse<AircraftDetail>>(`${environment.apiUrl}/flights/${icao24}`, { params })
      .pipe(map(r => r.data));
  }
}

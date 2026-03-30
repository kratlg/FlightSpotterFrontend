import {
  Component, OnDestroy, AfterViewInit,
  ElementRef, ViewChild, inject, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { Subject, takeUntil } from 'rxjs';
import { FlightService } from '../../core/services/flight.service';
import { AuthService } from '../../core/services/auth.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { Flight, AircraftDetail } from '../../models/flight.model';
import { AircraftDetailPanelComponent } from '../../shared/aircraft-detail-panel/aircraft-detail-panel.component';

const MAX_MARKERS = 1500;
const REFRESH_INTERVAL = 60000;
const HEADING_THRESHOLD = 5;

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, RouterLink, AircraftDetailPanelComponent],
  templateUrl: './map.component.html'
})
export class MapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef;

  private flightService = inject(FlightService);
  private favoriteService = inject(FavoriteService);
  auth = inject(AuthService);

  private map!: L.Map;
  private markers = new Map<string, { marker: L.Marker; heading: number }>();
  private routeGroup: L.LayerGroup | null = null;
  private destroy$ = new Subject<void>();
  private refreshTimer?: ReturnType<typeof setInterval>;
  private allFlights: Flight[] = [];

  favoriteIcaos = new Set<string>();

  selectedFlight = signal<Flight | null>(null);
  selectedDetail = signal<AircraftDetail | null>(null);
  loading = signal(true);
  detailLoading = signal(false);
  lastUpdate = signal<Date | null>(null);
  flightCount = signal(0);
  error = signal<string | null>(null);

  ngAfterViewInit(): void {
    this.initMap();
    this.fetchFlights();
    this.refreshTimer = setInterval(() => this.fetchFlights(), REFRESH_INTERVAL);

    if (this.auth.isLoggedIn()) {
      this.loadFavorites();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    clearInterval(this.refreshTimer);
    this.map?.remove();
  }

  private loadFavorites(): void {
    this.favoriteService.getFavorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (icaos) => {
          this.favoriteIcaos = new Set(icaos);
          // Mevcut markerleri favori rengine güncelle
          this.favoriteIcaos.forEach(icao24 => {
            const entry = this.markers.get(icao24);
            if (entry) {
              const isSelected = this.selectedFlight()?.icao24 === icao24;
              entry.marker.setIcon(this.createAircraftIcon(entry.heading, isSelected, true));
            }
          });
        }
      });
  }

  private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [30, 10],
      zoom: 4,
      minZoom: 2,
      maxZoom: 14,
      zoomControl: true,
      preferCanvas: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      keepBuffer: 2
    }).addTo(this.map);

    this.map.on('moveend zoomend', () => this.renderVisibleFlights());
    this.map.on('click', () => {
      this.selectedFlight.set(null);
      this.selectedDetail.set(null);
    });
  }

  private fetchFlights(): void {
    this.flightService.getLiveFlights()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (flights) => {
          this.allFlights = flights.filter(
            f => !f.onGround && f.latitude != null && f.longitude != null
          );
          this.lastUpdate.set(new Date());
          this.error.set(null);
          this.loading.set(false);
          this.renderVisibleFlights();
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Uçuş verisi alınamadı. 60s sonra tekrar denenecek.');
        }
      });
  }

  private renderVisibleFlights(): void {
    const bounds = this.map.getBounds();
    const visible = this.allFlights
      .filter(f => bounds.contains([f.latitude, f.longitude]))
      .slice(0, MAX_MARKERS);

    this.flightCount.set(visible.length);
    this.updateMarkers(visible);
  }

  private updateMarkers(flights: Flight[]): void {
    const visibleIcaos = new Set(flights.map(f => f.icao24));

    this.markers.forEach((entry, icao24) => {
      if (!visibleIcaos.has(icao24)) {
        entry.marker.remove();
        this.markers.delete(icao24);
      }
    });

    let i = 0;
    const chunkSize = 150;

    const processChunk = () => {
      const end = Math.min(i + chunkSize, flights.length);
      for (; i < end; i++) {
        this.addOrUpdateMarker(flights[i]);
      }
      if (i < flights.length) requestAnimationFrame(processChunk);
    };

    requestAnimationFrame(processChunk);
  }

  private addOrUpdateMarker(flight: Flight): void {
    const existing = this.markers.get(flight.icao24);
    const heading = flight.trueTrack ?? 0;
    const isFav = this.favoriteIcaos.has(flight.icao24);
    const isSelected = this.selectedFlight()?.icao24 === flight.icao24;

    if (existing) {
      existing.marker.setLatLng([flight.latitude, flight.longitude]);
      if (Math.abs(existing.heading - heading) > HEADING_THRESHOLD) {
        existing.marker.setIcon(this.createAircraftIcon(heading, isSelected, isFav));
        existing.heading = heading;
      }
    } else {
      const marker = L.marker([flight.latitude, flight.longitude], {
        icon: this.createAircraftIcon(heading, false, isFav),
        title: flight.callsign || flight.icao24
      });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        this.onFlightClick(flight);
      });
      marker.addTo(this.map);
      this.markers.set(flight.icao24, { marker, heading });
    }
  }

  private createAircraftIcon(heading: number, selected: boolean, favorite: boolean): L.DivIcon {
    let color: string;
    let glowColor: string;
    let size: number;

    if (favorite && selected) {
      color = '#FFD700';
      glowColor = 'rgba(255,215,0,1)';
      size = 26;
    } else if (favorite) {
      color = '#FFD700';
      glowColor = 'rgba(255,215,0,0.85)';
      size = 24;
    } else if (selected) {
      color = '#f97316';
      glowColor = 'rgba(249,115,22,1)';
      size = 24;
    } else {
      color = '#00d4ff';
      glowColor = 'rgba(0,212,255,0.6)';
      size = 20;
    }

    const glowRadius = favorite ? 8 : selected ? 8 : 3;
    const filter = `drop-shadow(0 0 ${glowRadius}px ${glowColor})`;

    // Gerçekçi üstten görünüm uçak ikonu (Material Design flight icon)
    const svg = `<svg width="${size}" height="${size}" viewBox="0 0 24 24"
      style="transform:rotate(${heading}deg);filter:${filter};transform-origin:center"
      fill="${color}" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
    </svg>`;

    return L.divIcon({
      html: svg,
      className: '',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });
  }

  private onFlightClick(flight: Flight): void {
    const prev = this.selectedFlight();
    if (prev) {
      const e = this.markers.get(prev.icao24);
      if (e) e.marker.setIcon(this.createAircraftIcon(e.heading, false, this.favoriteIcaos.has(prev.icao24)));
    }

    this.selectedFlight.set(flight);
    this.selectedDetail.set(null);

    const entry = this.markers.get(flight.icao24);
    if (entry) entry.marker.setIcon(this.createAircraftIcon(entry.heading, true, this.favoriteIcaos.has(flight.icao24)));

    this.clearRoute();
    this.detailLoading.set(true);
    this.flightService.getAircraftDetail(flight.icao24, flight.callsign)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (detail) => {
          const merged = {
            ...detail,
            callsign: flight.callsign,
            latitude: flight.latitude,
            longitude: flight.longitude,
            baroAltitude: flight.baroAltitude,
            altitudeFeet: flight.altitudeFeet,
            velocity: flight.velocity,
            speedKnots: flight.speedKnots,
            trueTrack: flight.trueTrack,
            verticalRate: flight.verticalRate,
            onGround: flight.onGround,
            squawk: flight.squawk
          };
          this.selectedDetail.set(merged);
          this.detailLoading.set(false);
          this.drawRoute(merged);
        },
        error: () => this.detailLoading.set(false)
      });
  }

  onToggleFavorite(): void {
    const flight = this.selectedFlight();
    if (!flight) return;

    const icao24 = flight.icao24;
    const isFav = this.favoriteIcaos.has(icao24);

    if (isFav) {
      this.favoriteService.removeFavorite(icao24).subscribe(() => {
        this.favoriteIcaos.delete(icao24);
        this.refreshMarkerIcon(icao24, true);
      });
    } else {
      this.favoriteService.addFavorite(icao24).subscribe(() => {
        this.favoriteIcaos.add(icao24);
        this.refreshMarkerIcon(icao24, true);
      });
    }
  }

  private refreshMarkerIcon(icao24: string, selected: boolean): void {
    const entry = this.markers.get(icao24);
    if (entry) {
      entry.marker.setIcon(this.createAircraftIcon(entry.heading, selected, this.favoriteIcaos.has(icao24)));
    }
  }

  private drawRoute(detail: AircraftDetail): void {
    this.clearRoute();
    const { origin, destination } = detail;
    if (!origin?.latitude || !destination?.latitude) return;

    this.routeGroup = L.layerGroup().addTo(this.map);

    L.polyline([
      [origin.latitude, origin.longitude!],
      [detail.latitude!, detail.longitude!],
      [destination.latitude, destination.longitude!]
    ], {
      color: '#00d4ff',
      weight: 2,
      opacity: 0.6,
      dashArray: '10, 8'
    }).addTo(this.routeGroup);

    L.circleMarker([origin.latitude, origin.longitude!], {
      radius: 7, color: '#10b981', fillColor: '#10b981', fillOpacity: 0.9, weight: 2
    }).bindTooltip(`✈ ${origin.iataCode ?? origin.icaoCode} — ${origin.name}`, { permanent: false })
      .addTo(this.routeGroup);

    L.circleMarker([destination.latitude, destination.longitude!], {
      radius: 7, color: '#f97316', fillColor: '#f97316', fillOpacity: 0.9, weight: 2
    }).bindTooltip(`🏁 ${destination.iataCode ?? destination.icaoCode} — ${destination.name}`, { permanent: false })
      .addTo(this.routeGroup);
  }

  private clearRoute(): void {
    this.routeGroup?.remove();
    this.routeGroup = null;
  }

  closePanel(): void {
    const prev = this.selectedFlight();
    if (prev) {
      const e = this.markers.get(prev.icao24);
      if (e) e.marker.setIcon(this.createAircraftIcon(e.heading, false, this.favoriteIcaos.has(prev.icao24)));
    }
    this.selectedFlight.set(null);
    this.selectedDetail.set(null);
    this.clearRoute();
  }

  isFavoriteSelected(): boolean {
    const f = this.selectedFlight();
    return f ? this.favoriteIcaos.has(f.icao24) : false;
  }

  formatTime(date: Date | null): string {
    return date ? date.toLocaleTimeString() : '--';
  }
}

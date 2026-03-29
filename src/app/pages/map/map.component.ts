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
import { Flight, AircraftDetail } from '../../models/flight.model';
import { AircraftDetailPanelComponent } from '../../shared/aircraft-detail-panel/aircraft-detail-panel.component';

const MAX_MARKERS = 1500;
const REFRESH_INTERVAL = 30000;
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
  auth = inject(AuthService);

  private map!: L.Map;
  private markers = new Map<string, { marker: L.Marker; heading: number }>();
  private routeGroup: L.LayerGroup | null = null;
  private destroy$ = new Subject<void>();
  private refreshTimer?: ReturnType<typeof setInterval>;

  // Tüm çekilen uçuşlar bellekte tutulur
  private allFlights: Flight[] = [];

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
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    clearInterval(this.refreshTimer);
    this.map?.remove();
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

    // Harita hareket edince API'ye gitme — bellekteki veriyi filtrele
    this.map.on('moveend zoomend', () => this.renderVisibleFlights());

    this.map.on('click', () => {
      this.selectedFlight.set(null);
      this.selectedDetail.set(null);
    });
  }

  // Sadece 30s'de bir API'ye gider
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
          this.error.set('Uçuş verisi alınamadı. 30s sonra tekrar denenecek.');
        }
      });
  }

  // Harita taşındığında veya veri geldiğinde — sadece görünen alandakileri göster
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

    // Görünmeyenleri kaldır
    this.markers.forEach((entry, icao24) => {
      if (!visibleIcaos.has(icao24)) {
        entry.marker.remove();
        this.markers.delete(icao24);
      }
    });

    // Chunk'lara bölerek ekle — UI'ı bloke etme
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

    if (existing) {
      existing.marker.setLatLng([flight.latitude, flight.longitude]);
      if (Math.abs(existing.heading - heading) > HEADING_THRESHOLD) {
        const isSelected = this.selectedFlight()?.icao24 === flight.icao24;
        existing.marker.setIcon(this.createAircraftIcon(heading, isSelected));
        existing.heading = heading;
      }
    } else {
      const marker = L.marker([flight.latitude, flight.longitude], {
        icon: this.createAircraftIcon(heading, false),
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

  private createAircraftIcon(heading: number, selected: boolean): L.DivIcon {
    const color = selected ? '#f97316' : '#00d4ff';
    const glow = selected
      ? 'drop-shadow(0 0 8px rgba(249,115,22,1))'
      : 'drop-shadow(0 0 4px rgba(0,212,255,0.7))';

    return L.divIcon({
      html: `<svg width="22" height="22" viewBox="0 0 24 24"
               style="transform:rotate(${heading}deg);filter:${glow};transform-origin:center"
               fill="${color}" xmlns="http://www.w3.org/2000/svg">
               <path d="M12 2L6 10h3v7l-3 1.5V21l6-2 6 2v-2.5L15 17v-7h3L12 2z"/>
             </svg>`,
      className: '',
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });
  }

  private onFlightClick(flight: Flight): void {
    const prev = this.selectedFlight();
    if (prev) {
      const e = this.markers.get(prev.icao24);
      if (e) e.marker.setIcon(this.createAircraftIcon(e.heading, false));
    }

    this.selectedFlight.set(flight);
    this.selectedDetail.set(null);

    const entry = this.markers.get(flight.icao24);
    if (entry) entry.marker.setIcon(this.createAircraftIcon(entry.heading, true));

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

  private drawRoute(detail: import('../../models/flight.model').AircraftDetail): void {
    this.clearRoute();
    const { origin, destination } = detail;
    if (!origin?.latitude || !destination?.latitude) return;

    this.routeGroup = L.layerGroup().addTo(this.map);

    // Dashed route line: kalkış → uçak → varış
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

    // Kalkış havalimanı (yeşil)
    L.circleMarker([origin.latitude, origin.longitude!], {
      radius: 7, color: '#10b981', fillColor: '#10b981', fillOpacity: 0.9, weight: 2
    }).bindTooltip(`✈ ${origin.iataCode ?? origin.icaoCode} — ${origin.name}`, { permanent: false })
      .addTo(this.routeGroup);

    // Varış havalimanı (turuncu)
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
      if (e) e.marker.setIcon(this.createAircraftIcon(e.heading, false));
    }
    this.selectedFlight.set(null);
    this.selectedDetail.set(null);
    this.clearRoute();
  }

  formatTime(date: Date | null): string {
    return date ? date.toLocaleTimeString() : '--';
  }
}

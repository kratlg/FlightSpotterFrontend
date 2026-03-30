import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Flight, AircraftDetail } from '../../models/flight.model';

@Component({
  selector: 'app-aircraft-detail-panel',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './aircraft-detail-panel.component.html'
})
export class AircraftDetailPanelComponent {
  @Input() flight!: Flight;
  @Input() detail: AircraftDetail | null = null;
  @Input() loading = false;
  @Input() isLoggedIn = false;
  @Input() isFavorite = false;
  @Output() close = new EventEmitter<void>();
  @Output() toggleFavorite = new EventEmitter<void>();

  activePhoto = 0;

  getSpotQueryParams() {
    return {
      icao24: this.flight.icao24,
      registration: this.detail?.registration ?? '',
      model: this.detail?.model ?? '',
      altitude: this.flight.baroAltitude ?? '',
      speed: this.flight.velocity ?? ''
    };
  }

  formatAlt(meters: number | null | undefined): string {
    if (meters == null) return '—';
    return `${Math.round(meters * 3.28084).toLocaleString()} ft`;
  }

  formatSpeed(ms: number | null | undefined): string {
    if (ms == null) return '—';
    return `${Math.round(ms * 1.94384)} kts`;
  }

  formatHeading(deg: number | null | undefined): string {
    if (deg == null) return '—';
    const dirs = ['N','NE','E','SE','S','SW','W','NW'];
    return `${Math.round(deg)}° ${dirs[Math.round(deg / 45) % 8]}`;
  }

  getVerticalTrend(vr: number | null | undefined): string {
    if (vr == null || Math.abs(vr) < 1) return '→ Level';
    return vr > 0 ? '↑ Climbing' : '↓ Descending';
  }

  getVerticalColor(vr: number | null | undefined): string {
    if (vr == null || Math.abs(vr) < 1) return 'text-fs-muted';
    return vr > 0 ? 'text-fs-green' : 'text-fs-orange';
  }
}

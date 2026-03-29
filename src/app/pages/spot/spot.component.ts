import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { SpotService } from '../../core/services/spot.service';

@Component({
  selector: 'app-spot',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './spot.component.html'
})
export class SpotComponent implements OnInit {
  private spotService = inject(SpotService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  icao24 = '';
  registration = '';
  aircraftModel = '';
  airline = '';

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.icao24 = params['icao24'] ?? '';
      this.registration = params['registration'] ?? '';
      this.aircraftModel = params['model'] ?? '';
    });
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.error.set('Sadece resim dosyaları yüklenebilir.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.error.set('Dosya boyutu 10MB sınırını aşıyor.');
      return;
    }

    this.selectedFile = file;
    this.error.set(null);
    const reader = new FileReader();
    reader.onload = () => (this.previewUrl = reader.result as string);
    reader.readAsDataURL(file);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      const fakeEvent = { target: { files: [file] } } as unknown as Event;
      this.onFileSelect(fakeEvent);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onSubmit(): void {
    if (!this.selectedFile) {
      this.error.set('Lütfen bir fotoğraf seçin.');
      return;
    }
    if (!this.registration && !this.aircraftModel && !this.airline) {
      this.error.set('En az bir alan doldurulmalıdır.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.spotService.createSpot({
      icao24: this.icao24 || undefined,
      registration: this.registration || undefined,
      aircraftModel: this.aircraftModel || undefined,
      airline: this.airline || undefined,
    }, this.selectedFile).subscribe({
      next: () => {
        this.success.set(true);
        this.loading.set(false);
        setTimeout(() => this.router.navigate(['/collection']), 1500);
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Spot yüklenemedi.');
        this.loading.set(false);
      }
    });
  }

  clearFile(): void {
    this.selectedFile = null;
    this.previewUrl = null;
  }
}

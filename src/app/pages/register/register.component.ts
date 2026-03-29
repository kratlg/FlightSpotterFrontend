import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  email = '';
  password = '';
  displayName = '';
  loading = signal(false);
  error = signal<string | null>(null);
  showPassword = false;

  get passwordStrength(): { label: string; color: string; width: string } {
    const p = this.password;
    if (!p) return { label: '', color: 'bg-fs-border', width: '0%' };
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { label: 'Weak', color: 'bg-fs-red', width: '25%' };
    if (score <= 2) return { label: 'Fair', color: 'bg-fs-orange', width: '50%' };
    if (score <= 3) return { label: 'Good', color: 'bg-fs-blue', width: '75%' };
    return { label: 'Strong', color: 'bg-fs-green', width: '100%' };
  }

  onSubmit(): void {
    if (!this.username || !this.email || !this.password) return;
    this.loading.set(true);
    this.error.set(null);

    this.auth.register({
      username: this.username,
      email: this.email,
      password: this.password,
      displayName: this.displayName || this.username
    }).subscribe({
      next: () => this.router.navigate(['/map']),
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Registration failed. Please try again.');
        this.loading.set(false);
      }
    });
  }
}

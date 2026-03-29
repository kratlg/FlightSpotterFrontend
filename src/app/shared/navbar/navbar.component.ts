import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="glass-card rounded-none border-x-0 border-t-0 border-b border-fs-border px-6 py-3 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto flex items-center justify-between">

        <!-- Logo -->
        <a routerLink="/map" class="flex items-center gap-3 group">
          <div class="relative w-9 h-9">
            <div class="absolute inset-0 bg-fs-cyan opacity-20 rounded-full group-hover:opacity-30 transition-opacity"></div>
            <svg viewBox="0 0 36 36" class="w-9 h-9 text-fs-cyan" fill="currentColor">
              <path d="M18 4L8 14h4v8l-4 2v4l10-3 10 3v-4l-4-2v-8h4L18 4z"/>
            </svg>
          </div>
          <div>
            <span class="text-fs-cyan font-bold text-lg tracking-wider text-glow-cyan">FLIGHT</span>
            <span class="text-fs-text font-bold text-lg tracking-wider">SPOTTER</span>
          </div>
        </a>

        <!-- Nav Links -->
        <div class="hidden md:flex items-center gap-1">
          <a routerLink="/map" routerLinkActive="text-fs-cyan bg-fs-cyan bg-opacity-10"
             class="nav-link flex items-center gap-2 px-4 py-2 rounded-lg text-fs-muted hover:text-fs-text hover:bg-white hover:bg-opacity-5 transition-all duration-200 text-sm font-medium">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
            </svg>
            Live Map
          </a>

          <a routerLink="/community" routerLinkActive="text-fs-cyan bg-fs-cyan bg-opacity-10"
             class="nav-link flex items-center gap-2 px-4 py-2 rounded-lg text-fs-muted hover:text-fs-text hover:bg-white hover:bg-opacity-5 transition-all duration-200 text-sm font-medium">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0"/>
            </svg>
            Community
          </a>

          @if (auth.isLoggedIn()) {
            <a routerLink="/spot" routerLinkActive="text-fs-cyan bg-fs-cyan bg-opacity-10"
               class="nav-link flex items-center gap-2 px-4 py-2 rounded-lg text-fs-muted hover:text-fs-text hover:bg-white hover:bg-opacity-5 transition-all duration-200 text-sm font-medium">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              Spot Aircraft
            </a>

            <a routerLink="/collection" routerLinkActive="text-fs-cyan bg-fs-cyan bg-opacity-10"
               class="nav-link flex items-center gap-2 px-4 py-2 rounded-lg text-fs-muted hover:text-fs-text hover:bg-white hover:bg-opacity-5 transition-all duration-200 text-sm font-medium">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
              </svg>
              Collection
            </a>
          }
        </div>

        <!-- Auth Actions -->
        <div class="flex items-center gap-3">
          @if (auth.isLoggedIn()) {
            <div class="hidden md:flex items-center gap-2">
              <div class="w-2 h-2 rounded-full bg-fs-green relative pulse-dot"></div>
              <span class="text-fs-muted text-sm">{{ auth.currentUser()?.username }}</span>
            </div>
            <button (click)="auth.logout()"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg border border-fs-border text-fs-muted hover:text-fs-red hover:border-fs-red transition-all duration-200 text-sm">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              Logout
            </button>
          } @else {
            <a routerLink="/login"
               class="px-4 py-2 text-fs-muted hover:text-fs-text transition-colors text-sm font-medium">
              Sign In
            </a>
            <a routerLink="/register"
               class="btn-primary text-sm py-2 px-5">
              Get Started
            </a>
          }
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
}

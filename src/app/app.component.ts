import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <div class="min-h-screen bg-fs-dark flex flex-col">
      <app-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
    </div>
  `
})
export class AppComponent {}

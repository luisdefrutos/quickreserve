import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Restaurant } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-restaurant-list',
  standalone: true,
  imports: [RouterLink, FormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <h2>Restaurantes</h2>
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:24px;flex-wrap:wrap;">
      <mat-form-field appearance="outline" style="flex:1;min-width:240px;">
        <mat-label>Buscar por nombre o ubicación</mat-label>
        <input matInput [(ngModel)]="search" (ngModelChange)="onSearch()" placeholder="ej: La Trattoria, Madrid..." />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>
      @if (auth.isRestaurant()) {
        <a mat-raised-button color="accent" routerLink="/dashboard">+ Añadir mi restaurante</a>
      }
    </div>

    @if (loading()) {
      <div style="text-align:center;padding:40px;"><mat-spinner /></div>
    } @else if (restaurants().length === 0) {
      <p style="text-align:center;color:#666;padding:40px;">No se encontraron restaurantes.</p>
    } @else {
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px;">
        @for (r of restaurants(); track r.id) {
          <mat-card style="cursor:pointer;" routerLink="/restaurants/{{ r.id }}">
            <mat-card-header>
              <mat-card-title>{{ r.name }}</mat-card-title>
              <mat-card-subtitle>📍 {{ r.location }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content style="padding-top:8px;">
              <p>🪑 {{ r.total_tables }} mesas</p>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button color="primary" routerLink="/restaurants/{{ r.id }}">Ver detalle</a>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    }
  `
})
export class RestaurantListComponent implements OnInit {
  restaurantSvc = inject(RestaurantService);
  auth = inject(AuthService);
  restaurants = signal<Restaurant[]>([]);
  loading = signal(false);
  search = '';
  private searchTimer: any;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.restaurantSvc.getAll(this.search || undefined).subscribe({
      next: (data) => { this.restaurants.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.load(), 400);
  }
}

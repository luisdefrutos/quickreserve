import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { RestaurantService } from '../../core/services/restaurant.service';
import { Restaurant } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-restaurant-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, MatChipsModule],
  template: `
    @if (loading()) {
      <div style="text-align:center;padding:60px;"><mat-spinner /></div>
    } @else if (restaurant(); as r) {
      <a mat-button routerLink="/restaurants">← Volver</a>
      <mat-card style="margin-top:16px;">
        <mat-card-header>
          <mat-card-title style="font-size:1.6rem;">{{ r.name }}</mat-card-title>
          <mat-card-subtitle>📍 {{ r.location }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content style="padding-top:16px;">
          <p>🪑 <strong>Mesas totales:</strong> {{ r.total_tables }}</p>

          @if (r.opening_hours) {
            <h4>Horarios</h4>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              @for (entry of getHours(r); track entry.day) {
                <mat-chip>{{ entry.day }}: {{ entry.hours }}</mat-chip>
              }
            </div>
          }

          <div style="margin-top:24px;display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;">
            <mat-form-field appearance="outline">
              <mat-label>Fecha</mat-label>
              <input matInput type="date" [(ngModel)]="date" [min]="today" (ngModelChange)="checkAvailability(r.id)" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Hora</mat-label>
              <input matInput type="time" [(ngModel)]="time" (ngModelChange)="checkAvailability(r.id)" />
            </mat-form-field>
          </div>

          @if (availability() !== null) {
            <p [style.color]="availability()! > 0 ? '#4caf50' : '#f44336'" style="font-weight:600;">
              {{ availability()! > 0 ? '✅ ' + availability() + ' mesas disponibles' : '❌ Sin disponibilidad para este horario' }}
            </p>
          }
        </mat-card-content>
        <mat-card-actions style="padding:16px;">
          @if (auth.isClient()) {
            <a mat-raised-button color="primary" [routerLink]="['/reserve', r.id]"
               [queryParams]="{date, time}" [disabled]="availability() === 0">
              Reservar mesa
            </a>
          } @else if (!auth.isLoggedIn()) {
            <a mat-raised-button color="primary" routerLink="/login">Inicia sesión para reservar</a>
          }
        </mat-card-actions>
      </mat-card>
    }
  `
})
export class RestaurantDetailComponent implements OnInit {
  route = inject(ActivatedRoute);
  restaurantSvc = inject(RestaurantService);
  auth = inject(AuthService);
  restaurant = signal<Restaurant | null>(null);
  loading = signal(true);
  availability = signal<number | null>(null);
  date = '';
  time = '';
  today = new Date().toISOString().split('T')[0];

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.restaurantSvc.getOne(id).subscribe({
      next: (r) => { this.restaurant.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  checkAvailability(id: number) {
    if (!this.date || !this.time) return;
    this.restaurantSvc.getOne(id, this.date, this.time).subscribe(
      (r) => this.availability.set(r.availability ?? null)
    );
  }

  getHours(r: Restaurant): { day: string; hours: string }[] {
    const h = typeof r.opening_hours === 'string' ? JSON.parse(r.opening_hours) : r.opening_hours;
    return h ? Object.entries(h).map(([day, hours]) => ({ day, hours: hours as string })) : [];
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReservationService } from '../../core/services/reservation.service';
import { NotificationService } from '../../core/services/notification.service';
import { Reservation } from '../../core/models/models';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule, MatChipsModule, MatProgressSpinnerModule],
  template: `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
      <h2>Mis Reservas</h2>
      <a mat-raised-button color="primary" routerLink="/restaurants">+ Nueva reserva</a>
    </div>

    @if (loading()) {
      <div style="text-align:center;padding:40px;"><mat-spinner /></div>
    } @else if (reservations().length === 0) {
      <p style="text-align:center;color:#666;padding:40px;">
        No tienes reservas aún. <a routerLink="/restaurants">Busca un restaurante</a>
      </p>
    } @else {
      <div style="display:flex;flex-direction:column;gap:16px;">
        @for (r of reservations(); track r.id) {
          <mat-card>
            <mat-card-header>
              <mat-card-title>{{ r.restaurant?.name || 'Restaurante #' + r.restaurant_id }}</mat-card-title>
              <mat-card-subtitle>📍 {{ r.restaurant?.location }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content style="padding-top:8px;">
              <p>📅 {{ r.date }} a las {{ r.time }} — 👥 {{ r.guests }} personas</p>
              <mat-chip [style.background]="statusColor(r.status)" style="color:white;">
                {{ statusLabel(r.status) }}
              </mat-chip>
            </mat-card-content>
            @if (r.status !== 'cancelled') {
              <mat-card-actions>
                <button mat-button color="warn" (click)="cancel(r)">Cancelar</button>
              </mat-card-actions>
            }
          </mat-card>
        }
      </div>
    }
  `
})
export class MyReservationsComponent implements OnInit {
  reservationSvc = inject(ReservationService);
  notif = inject(NotificationService);
  reservations = signal<Reservation[]>([]);
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.reservationSvc.getMine().subscribe({
      next: (data) => { this.reservations.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  cancel(r: Reservation) {
    this.reservationSvc.changeStatus(r.id, 'cancelled').subscribe({
      next: () => { this.notif.info(`Reserva #${r.id} cancelada`); this.load(); },
      error: (err) => this.notif.error(err.error?.message || 'Error al cancelar'),
    });
  }

  statusLabel(s: string) {
    return { pending: 'Pendiente', confirmed: '✅ Confirmada', cancelled: 'Cancelada' }[s] || s;
  }

  statusColor(s: string) {
    return { pending: '#ff9800', confirmed: '#4caf50', cancelled: '#9e9e9e' }[s] || '#9e9e9e';
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { RestaurantService } from '../core/services/restaurant.service';
import { ReservationService } from '../core/services/reservation.service';
import { NotificationService } from '../core/services/notification.service';
import { Restaurant, Reservation, ReservationStatus } from '../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule, MatProgressSpinnerModule, MatTabsModule],
  template: `
    <h2>Dashboard del Restaurante</h2>

    <mat-tab-group>
      <!-- TAB 1: Mis restaurantes -->
      <mat-tab label="Mis Restaurantes">
        <div style="padding:16px;">
          @if (loadingR()) {
            <mat-spinner />
          } @else if (myRestaurants().length === 0) {
            <p>No tienes restaurantes registrados aún.</p>
          } @else {
            <div style="display:flex;flex-direction:column;gap:12px;">
              @for (r of myRestaurants(); track r.id) {
                <mat-card [style.border-left]="selected()?.id === r.id ? '4px solid #3f51b5' : 'none'"
                          style="cursor:pointer;" (click)="selectRestaurant(r)">
                  <mat-card-header>
                    <mat-card-title>{{ r.name }}</mat-card-title>
                    <mat-card-subtitle>📍 {{ r.location }} — 🪑 {{ r.total_tables }} mesas</mat-card-subtitle>
                  </mat-card-header>
                </mat-card>
              }
            </div>
          }
          <div style="margin-top:16px;">
            <button mat-raised-button color="primary" (click)="showCreateForm = !showCreateForm">
              {{ showCreateForm ? 'Cancelar' : '+ Registrar restaurante' }}
            </button>
          </div>

          @if (showCreateForm) {
            <mat-card style="margin-top:16px;">
              <mat-card-header><mat-card-title>Nuevo restaurante</mat-card-title></mat-card-header>
              <mat-card-content style="padding-top:16px;">
                <mat-form-field appearance="outline" style="width:100%">
                  <mat-label>Nombre</mat-label>
                  <input matInput [(ngModel)]="newR.name" />
                </mat-form-field>
                <mat-form-field appearance="outline" style="width:100%">
                  <mat-label>Ubicación</mat-label>
                  <input matInput [(ngModel)]="newR.location" />
                </mat-form-field>
                <mat-form-field appearance="outline" style="width:100%">
                  <mat-label>Número de mesas</mat-label>
                  <input matInput type="number" [(ngModel)]="newR.total_tables" min="1" />
                </mat-form-field>
                <button mat-raised-button color="accent" (click)="createRestaurant()">Guardar</button>
              </mat-card-content>
            </mat-card>
          }
        </div>
      </mat-tab>

      <!-- TAB 2: Reservas -->
      <mat-tab label="Reservas{{ selected() ? ' — ' + selected()!.name : '' }}">
        <div style="padding:16px;">
          @if (!selected()) {
            <p style="color:#666;">Selecciona un restaurante en la pestaña anterior para ver sus reservas.</p>
          } @else {
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px;align-items:flex-end;">
              <mat-form-field appearance="outline">
                <mat-label>Filtrar por fecha</mat-label>
                <input matInput type="date" [(ngModel)]="filterDate" (ngModelChange)="loadReservations()" />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Filtrar por estado</mat-label>
                <mat-select [(ngModel)]="filterStatus" (ngModelChange)="loadReservations()">
                  <mat-option value="">Todos</mat-option>
                  <mat-option value="pending">Pendientes</mat-option>
                  <mat-option value="confirmed">Confirmadas</mat-option>
                  <mat-option value="cancelled">Canceladas</mat-option>
                </mat-select>
              </mat-form-field>
              <button mat-button (click)="clearFilters()">Limpiar filtros</button>
            </div>

            @if (loadingRes()) {
              <mat-spinner />
            } @else if (reservations().length === 0) {
              <p style="color:#666;">No hay reservas con los filtros seleccionados.</p>
            } @else {
              <div style="display:flex;flex-direction:column;gap:12px;">
                @for (res of reservations(); track res.id) {
                  <mat-card>
                    <mat-card-header>
                      <mat-card-title>
                        👤 {{ res.client?.name || 'Cliente #' + res.client_id }}
                        <small style="font-weight:400;margin-left:8px;">{{ res.client?.email }}</small>
                      </mat-card-title>
                      <mat-card-subtitle>📅 {{ res.date }} · ⏰ {{ res.time }} · 👥 {{ res.guests }} personas</mat-card-subtitle>
                    </mat-card-header>
                    <mat-card-content>
                      <mat-chip [style.background]="statusColor(res.status)" style="color:white;">
                        {{ statusLabel(res.status) }}
                      </mat-chip>
                    </mat-card-content>
                    @if (res.status === 'pending') {
                      <mat-card-actions>
                        <button mat-raised-button color="primary" (click)="changeStatus(res, 'confirmed')">✅ Aceptar</button>
                        <button mat-raised-button color="warn" (click)="changeStatus(res, 'cancelled')">❌ Cancelar</button>
                      </mat-card-actions>
                    }
                  </mat-card>
                }
              </div>
            }
          }
        </div>
      </mat-tab>
    </mat-tab-group>
  `
})
export class DashboardComponent implements OnInit {
  restaurantSvc = inject(RestaurantService);
  reservationSvc = inject(ReservationService);
  notif = inject(NotificationService);

  myRestaurants = signal<Restaurant[]>([]);
  selected = signal<Restaurant | null>(null);
  reservations = signal<Reservation[]>([]);
  loadingR = signal(true);
  loadingRes = signal(false);
  showCreateForm = false;
  filterDate = '';
  filterStatus = '';
  newR = { name: '', location: '', total_tables: 5 };

  ngOnInit() {
    this.restaurantSvc.getMine().subscribe({
      next: (data) => {
        this.myRestaurants.set(data);
        this.loadingR.set(false);
        if (data.length > 0) this.selectRestaurant(data[0]);
      },
      error: () => this.loadingR.set(false),
    });
  }

  selectRestaurant(r: Restaurant) {
    this.selected.set(r);
    this.loadReservations();
  }

  loadReservations() {
    if (!this.selected()) return;
    this.loadingRes.set(true);
    const status = this.filterStatus as ReservationStatus | undefined;
    this.reservationSvc.getByRestaurant(this.selected()!.id, this.filterDate || undefined, status || undefined).subscribe({
      next: (data) => { this.reservations.set(data); this.loadingRes.set(false); },
      error: () => this.loadingRes.set(false),
    });
  }

  clearFilters() {
    this.filterDate = '';
    this.filterStatus = '';
    this.loadReservations();
  }

  createRestaurant() {
    if (!this.newR.name || !this.newR.location) return;
    this.restaurantSvc.create(this.newR).subscribe({
      next: (r) => {
        this.notif.success(`Restaurante "${r.name}" creado`);
        this.myRestaurants.update((list) => [...list, r]);
        this.showCreateForm = false;
        this.newR = { name: '', location: '', total_tables: 5 };
        this.selectRestaurant(r);
      },
      error: (err) => this.notif.error(err.error?.message || 'Error al crear restaurante'),
    });
  }

  changeStatus(res: Reservation, status: ReservationStatus) {
    this.reservationSvc.changeStatus(res.id, status).subscribe({
      next: () => {
        const label = status === 'confirmed' ? 'aceptada' : 'cancelada';
        this.notif.success(`Reserva #${res.id} ${label}`);
        this.loadReservations();
      },
      error: (err) => this.notif.error(err.error?.message || 'Error'),
    });
  }

  statusLabel(s: string) {
    return { pending: 'Pendiente', confirmed: '✅ Confirmada', cancelled: 'Cancelada' }[s] || s;
  }

  statusColor(s: string) {
    return { pending: '#ff9800', confirmed: '#4caf50', cancelled: '#9e9e9e' }[s] || '#9e9e9e';
  }
}

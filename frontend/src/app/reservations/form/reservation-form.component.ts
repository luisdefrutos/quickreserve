import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReservationService } from '../../core/services/reservation.service';
import { RestaurantService } from '../../core/services/restaurant.service';
import { NotificationService } from '../../core/services/notification.service';
import { Restaurant } from '../../core/models/models';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <a mat-button routerLink="/restaurants">← Volver</a>
    <div style="max-width:500px;margin:24px auto;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Reservar en {{ restaurant()?.name }}</mat-card-title>
          <mat-card-subtitle>{{ restaurant()?.location }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content style="padding-top:16px;">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Fecha</mat-label>
              <input matInput type="date" formControlName="date" [min]="today" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Hora</mat-label>
              <input matInput type="time" formControlName="time" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Número de comensales</mat-label>
              <input matInput type="number" formControlName="guests" min="1" max="20" />
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" style="width:100%" [disabled]="form.invalid || loading()">
              Confirmar reserva
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class ReservationFormComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  fb = inject(FormBuilder);
  reservationSvc = inject(ReservationService);
  restaurantSvc = inject(RestaurantService);
  notif = inject(NotificationService);
  restaurant = signal<Restaurant | null>(null);
  loading = signal(false);
  today = new Date().toISOString().split('T')[0];

  form = this.fb.group({
    date: [this.route.snapshot.queryParamMap.get('date') || '', Validators.required],
    time: [this.route.snapshot.queryParamMap.get('time') || '', Validators.required],
    guests: [2, [Validators.required, Validators.min(1)]],
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.restaurantSvc.getOne(id).subscribe((r) => this.restaurant.set(r));
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.reservationSvc.create({ restaurant_id: id, ...this.form.value } as any).subscribe({
      next: (r) => {
        this.notif.success(`Reserva #${r.id} creada. Pendiente de confirmación del restaurante.`);
        this.router.navigate(['/my-reservations']);
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'Error al crear la reserva');
        this.loading.set(false);
      },
    });
  }
}

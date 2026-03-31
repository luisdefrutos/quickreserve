import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
  template: `
    <div style="max-width:440px;margin:60px auto;">
      <mat-card>
        <mat-card-header><mat-card-title>Crear cuenta</mat-card-title></mat-card-header>
        <mat-card-content style="padding-top:16px;">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="name" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Contraseña</mat-label>
              <input matInput formControlName="password" type="password" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Teléfono (opcional)</mat-label>
              <input matInput formControlName="phone" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Tipo de cuenta</mat-label>
              <mat-select formControlName="role">
                <mat-option value="CLIENT">Cliente — quiero hacer reservas</mat-option>
                <mat-option value="RESTAURANT">Restaurante — quiero gestionar reservas</mat-option>
              </mat-select>
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" style="width:100%" [disabled]="form.invalid">
              Registrarse
            </button>
          </form>
        </mat-card-content>
        <mat-card-actions style="padding:16px;">
          <a routerLink="/login">¿Ya tienes cuenta? Inicia sesión</a>
        </mat-card-actions>
      </mat-card>
    </div>
  `
})
export class RegisterComponent {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  notif = inject(NotificationService);
  router = inject(Router);

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    phone: [''],
    role: ['CLIENT', Validators.required],
  });

  submit() {
    if (this.form.invalid) return;
    this.auth.register(this.form.value as any).subscribe({
      next: () => {
        this.notif.success('Cuenta creada. Inicia sesión.');
        this.router.navigate(['/login']);
      },
      error: (err) => this.notif.error(err.error?.message || 'Error al registrarse'),
    });
  }
}

import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div style="max-width:400px;margin:60px auto;">
      <mat-card>
        <mat-card-header><mat-card-title>Iniciar sesión</mat-card-title></mat-card-header>
        <mat-card-content style="padding-top:16px;">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" />
            </mat-form-field>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Contraseña</mat-label>
              <input matInput formControlName="password" type="password" />
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" style="width:100%" [disabled]="loading">
              @if (loading) { <mat-spinner diameter="20" style="display:inline-block"/> } @else { Entrar }
            </button>
          </form>
        </mat-card-content>
        <mat-card-actions style="padding:16px;">
          <a routerLink="/register">¿No tienes cuenta? Regístrate</a>
        </mat-card-actions>
      </mat-card>
    </div>
  `
})
export class LoginComponent {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  notif = inject(NotificationService);
  router = inject(Router);
  loading = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: (res) => {
        this.notif.success(`Bienvenido, ${res.user.name}`);
        if (res.user.role === 'RESTAURANT') this.router.navigate(['/dashboard']);
        else this.router.navigate(['/restaurants']);
      },
      error: (err) => {
        this.notif.error(err.error?.message || 'Error al iniciar sesión');
        this.loading = false;
      },
    });
  }
}

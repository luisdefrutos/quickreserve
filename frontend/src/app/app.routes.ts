import { Routes } from '@angular/router';
import { authGuard, clientGuard, restaurantGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'restaurants', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent),
  },
  {
    path: 'restaurants',
    loadComponent: () => import('./restaurants/list/restaurant-list.component').then(m => m.RestaurantListComponent),
  },
  {
    path: 'restaurants/:id',
    loadComponent: () => import('./restaurants/detail/restaurant-detail.component').then(m => m.RestaurantDetailComponent),
  },
  {
    path: 'reserve/:id',
    canActivate: [authGuard, clientGuard],
    loadComponent: () => import('./reservations/form/reservation-form.component').then(m => m.ReservationFormComponent),
  },
  {
    path: 'my-reservations',
    canActivate: [authGuard, clientGuard],
    loadComponent: () => import('./reservations/my-reservations/my-reservations.component').then(m => m.MyReservationsComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard, restaurantGuard],
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  { path: '**', redirectTo: 'restaurants' },
];

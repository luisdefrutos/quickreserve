import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Reservation, ReservationStatus } from '../models/models';

const API = 'http://localhost:3000/api/reservations';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  constructor(private http: HttpClient) {}

  create(data: { restaurant_id: number; date: string; time: string; guests: number }) {
    return this.http.post<Reservation>(API, data);
  }

  getMine() {
    return this.http.get<Reservation[]>(`${API}/mine`);
  }

  getByRestaurant(restaurantId: number, date?: string, status?: ReservationStatus) {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    if (status) params = params.set('status', status);
    return this.http.get<Reservation[]>(`${API}/restaurant/${restaurantId}`, { params });
  }

  changeStatus(id: number, status: ReservationStatus) {
    return this.http.patch<Reservation>(`${API}/${id}/status`, { status });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Restaurant } from '../models/models';

const API = 'http://localhost:3000/api/restaurants';

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  constructor(private http: HttpClient) {}

  getAll(search?: string) {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Restaurant[]>(API, { params });
  }

  getOne(id: number, date?: string, time?: string) {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    if (time) params = params.set('time', time);
    return this.http.get<Restaurant>(`${API}/${id}`, { params });
  }

  create(data: Partial<Restaurant>) {
    return this.http.post<Restaurant>(API, data);
  }

  update(id: number, data: Partial<Restaurant>) {
    return this.http.put<Restaurant>(`${API}/${id}`, data);
  }

  getMine() {
    return this.http.get<Restaurant[]>(`${API}/owner/mine`);
  }
}

export type UserRole = 'CLIENT' | 'RESTAURANT';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Restaurant {
  id: number;
  name: string;
  location: string;
  opening_hours: Record<string, string> | string | null;
  total_tables: number;
  owner_id: number;
  created_at: string;
  availability?: number;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Reservation {
  id: number;
  restaurant_id: number;
  client_id: number;
  date: string;
  time: string;
  guests: number;
  status: ReservationStatus;
  status_changed_at: string | null;
  created_at: string;
  restaurant?: Restaurant;
  client?: Partial<User>;
}

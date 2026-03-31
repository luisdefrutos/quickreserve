import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  restaurant_id: number;

  @Column()
  client_id: number;

  @Column()
  date: string; // format: YYYY-MM-DD

  @Column()
  time: string; // format: HH:MM

  @Column()
  guests: number;

  @Column({ type: 'text', default: ReservationStatus.PENDING })
  status: ReservationStatus;

  @Column({ nullable: true })
  status_changed_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.reservations)
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;

  @ManyToOne(() => User, (user) => user.reservations)
  @JoinColumn({ name: 'client_id' })
  client: User;
}

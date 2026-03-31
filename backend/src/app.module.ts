import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Restaurant } from './entities/restaurant.entity';
import { Reservation } from './entities/reservation.entity';
import { AuthModule } from './auth/auth.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { ReservationsModule } from './reservations/reservations.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'quickreserve.sqlite',
      entities: [User, Restaurant, Reservation],
      synchronize: true, // auto-creates tables in dev mode
    }),
    AuthModule,
    RestaurantsModule,
    ReservationsModule,
  ],
})
export class AppModule {}

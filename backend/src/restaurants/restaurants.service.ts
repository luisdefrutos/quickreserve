import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant } from '../entities/restaurant.entity';
import { Reservation, ReservationStatus } from '../entities/reservation.entity';
import { User } from '../entities/user.entity';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectRepository(Restaurant)
    private readonly restaurantsRepository: Repository<Restaurant>,
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
  ) {}

  // Req 5: Registro de restaurantes
  async create(dto: CreateRestaurantDto, owner: User): Promise<Restaurant> {
    const restaurant = this.restaurantsRepository.create({
      name: dto.name,
      location: dto.location,
      total_tables: dto.total_tables,
      opening_hours: dto.opening_hours ? JSON.stringify(dto.opening_hours) : undefined,
      owner_id: owner.id,
    });
    return this.restaurantsRepository.save(restaurant);
  }

  // Req 1: Búsqueda de restaurantes
  async findAll(search?: string): Promise<Restaurant[]> {
    const query = this.restaurantsRepository.createQueryBuilder('r');
    if (search) {
      query.where('r.name LIKE :s OR r.location LIKE :s', { s: `%${search}%` });
    }
    return query.getMany();
  }

  // Req 2: Visualización de información del restaurante con disponibilidad
  async findOne(id: number, date?: string, time?: string): Promise<any> {
    const restaurant = await this.restaurantsRepository.findOne({ where: { id } });
    if (!restaurant) {
      throw new NotFoundException('Restaurante no encontrado');
    }
    let availability: number | null = null;
    if (date && time) {
      const confirmed = await this.reservationsRepository.count({
        where: { restaurant_id: id, date, time, status: ReservationStatus.CONFIRMED },
      });
      availability = restaurant.total_tables - confirmed;
    }
    return {
      ...restaurant,
      opening_hours: restaurant.opening_hours ? JSON.parse(restaurant.opening_hours) : null,
      availability,
    };
  }

  // Req 6: Configuración del restaurante
  async update(id: number, dto: UpdateRestaurantDto, owner: User): Promise<Restaurant> {
    const restaurant = await this.restaurantsRepository.findOne({ where: { id } });
    if (!restaurant) {
      throw new NotFoundException('Restaurante no encontrado');
    }
    if (restaurant.owner_id !== owner.id) {
      throw new ForbiddenException('Solo el propietario puede editar este restaurante');
    }
    if (dto.name !== undefined) restaurant.name = dto.name;
    if (dto.location !== undefined) restaurant.location = dto.location;
    if (dto.total_tables !== undefined) restaurant.total_tables = dto.total_tables;
    if (dto.opening_hours !== undefined) restaurant.opening_hours = JSON.stringify(dto.opening_hours);
    return this.restaurantsRepository.save(restaurant);
  }

  async findByOwner(ownerId: number): Promise<Restaurant[]> {
    return this.restaurantsRepository.find({ where: { owner_id: ownerId } });
  }
}

import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation, ReservationStatus } from '../entities/reservation.entity';
import { Restaurant } from '../entities/restaurant.entity';
import { User, UserRole } from '../entities/user.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationsRepository: Repository<Reservation>,
    @InjectRepository(Restaurant)
    private readonly restaurantsRepository: Repository<Restaurant>,
  ) {}

  // Req 3 + Req 9: Crear reserva con validación de disponibilidad
  async create(dto: CreateReservationDto, client: User): Promise<Reservation> {
    const restaurant = await this.restaurantsRepository.findOne({ where: { id: dto.restaurant_id } });
    if (!restaurant) {
      throw new NotFoundException('Restaurante no encontrado');
    }

    // Req 9: Calcular disponibilidad
    const confirmedCount = await this.reservationsRepository.count({
      where: {
        restaurant_id: dto.restaurant_id,
        date: dto.date,
        time: dto.time,
        status: ReservationStatus.CONFIRMED,
      },
    });

    if (confirmedCount >= restaurant.total_tables) {
      throw new BadRequestException('No hay mesas disponibles para la fecha y hora seleccionadas');
    }

    const reservation = this.reservationsRepository.create({
      ...dto,
      client_id: client.id,
      status: ReservationStatus.PENDING,
    });
    return this.reservationsRepository.save(reservation);
  }

  // Req 7: Listar reservas del restaurante con filtros
  async findByRestaurant(restaurantId: number, owner: User, date?: string, status?: ReservationStatus) {
    const restaurant = await this.restaurantsRepository.findOne({ where: { id: restaurantId } });
    if (!restaurant) throw new NotFoundException('Restaurante no encontrado');
    if (restaurant.owner_id !== owner.id) throw new ForbiddenException('Acceso denegado');

    const query = this.reservationsRepository
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.client', 'client')
      .where('r.restaurant_id = :restaurantId', { restaurantId })
      .orderBy('r.date', 'ASC')
      .addOrderBy('r.time', 'ASC');

    if (date) query.andWhere('r.date = :date', { date });
    if (status) query.andWhere('r.status = :status', { status });

    const reservations = await query.getMany();
    return reservations.map((r) => ({
      ...r,
      client: r.client ? { id: r.client.id, name: r.client.name, email: r.client.email, phone: r.client.phone } : null,
    }));
  }

  // Req 4: Listar reservas del cliente (para consultar estado)
  async findByClient(clientId: number): Promise<Reservation[]> {
    return this.reservationsRepository.find({
      where: { client_id: clientId },
      relations: ['restaurant'],
      order: { created_at: 'DESC' },
    });
  }

  // Req 8: Cambiar estado (aceptar o cancelar)
  async changeStatus(id: number, newStatus: ReservationStatus, user: User): Promise<Reservation> {
    const reservation = await this.reservationsRepository.findOne({
      where: { id },
      relations: ['restaurant'],
    });
    if (!reservation) throw new NotFoundException('Reserva no encontrada');

    // Lógica de permisos: restaurante puede aceptar/cancelar, cliente solo puede cancelar la suya
    if (user.role === UserRole.RESTAURANT) {
      if (reservation.restaurant.owner_id !== user.id) {
        throw new ForbiddenException('No puedes gestionar reservas de otro restaurante');
      }
    } else {
      // CLIENT solo puede cancelar su propia reserva
      if (reservation.client_id !== user.id) {
        throw new ForbiddenException('Solo puedes cancelar tus propias reservas');
      }
      if (newStatus !== ReservationStatus.CANCELLED) {
        throw new ForbiddenException('Los clientes solo pueden cancelar reservas');
      }
    }

    // Solo se puede cambiar estado de reservas pendientes (o confirmar pendiente)
    if (reservation.status === ReservationStatus.CANCELLED) {
      throw new BadRequestException('No se puede modificar una reserva ya cancelada');
    }

    reservation.status = newStatus;
    reservation.status_changed_at = new Date();
    return this.reservationsRepository.save(reservation);
  }
}

import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { ReservationStatus } from '../entities/reservation.entity';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { UserRole } from '../entities/user.entity';

@Controller('api/reservations')
@UseGuards(AuthGuard('jwt'))
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  // Req 3: Crear reserva (solo clientes)
  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.CLIENT)
  create(@Body() dto: CreateReservationDto, @Request() req) {
    return this.reservationsService.create(dto, req.user);
  }

  // Req 4: Ver mis reservas (cliente)
  @Get('mine')
  @UseGuards(RolesGuard)
  @Roles(UserRole.CLIENT)
  findMine(@Request() req) {
    return this.reservationsService.findByClient(req.user.id);
  }

  // Req 7: Ver reservas de un restaurante (solo el propietario)
  @Get('restaurant/:restaurantId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.RESTAURANT)
  findByRestaurant(
    @Param('restaurantId', ParseIntPipe) restaurantId: number,
    @Query('date') date?: string,
    @Query('status') status?: ReservationStatus,
    @Request() req?,
  ) {
    return this.reservationsService.findByRestaurant(restaurantId, req.user, date, status);
  }

  // Req 8: Cambiar estado de reserva (aceptar/cancelar)
  @Patch(':id/status')
  changeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: ReservationStatus,
    @Request() req,
  ) {
    return this.reservationsService.changeStatus(id, status, req.user);
  }
}

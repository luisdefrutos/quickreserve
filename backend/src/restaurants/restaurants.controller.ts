import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { UserRole } from '../entities/user.entity';

@Controller('api/restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  // Req 1: Búsqueda pública de restaurantes (no requiere auth)
  @Get()
  findAll(@Query('search') search?: string) {
    return this.restaurantsService.findAll(search);
  }

  // Req 2: Perfil de restaurante con disponibilidad (no requiere auth)
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Query('date') date?: string,
    @Query('time') time?: string,
  ) {
    return this.restaurantsService.findOne(id, date, time);
  }

  // Req 5: Registro/creación de restaurante (solo rol RESTAURANT)
  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.RESTAURANT)
  create(@Body() dto: CreateRestaurantDto, @Request() req) {
    return this.restaurantsService.create(dto, req.user);
  }

  // Req 6: Actualización de perfil (solo propietario con rol RESTAURANT)
  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.RESTAURANT)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRestaurantDto, @Request() req) {
    return this.restaurantsService.update(id, dto, req.user);
  }

  // Mis restaurantes (para el dashboard del restaurante)
  @Get('owner/mine')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.RESTAURANT)
  findMine(@Request() req) {
    return this.restaurantsService.findByOwner(req.user.id);
  }
}

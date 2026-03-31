import { IsDateString, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateReservationDto {
  @IsNumber()
  restaurant_id: number;

  @IsNotEmpty()
  @IsDateString()
  date: string; // YYYY-MM-DD

  @IsNotEmpty()
  @IsString()
  time: string; // HH:MM

  @IsNumber()
  @Min(1)
  guests: number;
}

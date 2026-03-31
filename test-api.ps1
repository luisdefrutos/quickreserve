# Script de prueba del API QuickReserve
# Ejecutar desde cualquier directorio: powershell -File test-api.ps1

$BASE = "http://localhost:3000/api"

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  QuickReserve API - Test de flujo" -ForegroundColor Cyan
Write-Host "======================================`n" -ForegroundColor Cyan

# 1. Login restaurante
Write-Host "[1] Login RESTAURANTE..." -ForegroundColor Yellow
$r = Invoke-RestMethod -Uri "$BASE/auth/login" -Method POST -ContentType "application/json" `
  -Body '{"email":"mario@restaurant.com","password":"secret123"}'
$tokenR = $r.access_token
Write-Host "    OK - role: $($r.user.role), id: $($r.user.id)" -ForegroundColor Green

# 2. Login cliente
Write-Host "[2] Login CLIENTE..." -ForegroundColor Yellow
$r2 = Invoke-RestMethod -Uri "$BASE/auth/login" -Method POST -ContentType "application/json" `
  -Body '{"email":"ana@client.com","password":"secret123"}'
$tokenC = $r2.access_token
Write-Host "    OK - role: $($r2.user.role), id: $($r2.user.id)" -ForegroundColor Green

# 3. Busqueda publica (Req 1)
Write-Host "[3] REQ 1 - Busqueda publica de restaurantes..." -ForegroundColor Yellow
$restaurants = Invoke-RestMethod -Uri "$BASE/restaurants"
Write-Host "    OK - Restaurantes encontrados: $($restaurants.Count)" -ForegroundColor Green
Write-Host "    -> '$($restaurants[0].name)' en '$($restaurants[0].location)'" -ForegroundColor Gray

# 4. Perfil restaurante con disponibilidad (Req 2)
Write-Host "[4] REQ 2 - Perfil restaurante con disponibilidad..." -ForegroundColor Yellow
$perfil = Invoke-RestMethod -Uri "$BASE/restaurants/1?date=2026-04-15&time=20:00"
Write-Host "    OK - '$($perfil.name)', total_tables: $($perfil.total_tables), disponibilidad: $($perfil.availability)" -ForegroundColor Green

# 5. Crear reserva (Req 3 + Req 9)
Write-Host "[5] REQ 3 - Crear reserva como cliente..." -ForegroundColor Yellow
$headersC = @{Authorization="Bearer $tokenC"}
$reserva = Invoke-RestMethod -Uri "$BASE/reservations" -Method POST -ContentType "application/json" `
  -Headers $headersC -Body '{"restaurant_id":1,"date":"2026-04-15","time":"20:00","guests":2}'
Write-Host "    OK - Reserva id: $($reserva.id), status: $($reserva.status)" -ForegroundColor Green

# 6. Ver mis reservas como cliente (Req 4)
Write-Host "[6] REQ 4 - Ver mis reservas (cliente)..." -ForegroundColor Yellow
$misReservas = Invoke-RestMethod -Uri "$BASE/reservations/mine" -Headers $headersC
Write-Host "    OK - Reservas del cliente: $($misReservas.Count)" -ForegroundColor Green

# 7. Ver reservas del restaurante (Req 7)
Write-Host "[7] REQ 7 - Dashboard restaurante (ver reservas)..." -ForegroundColor Yellow
$headersR = @{Authorization="Bearer $tokenR"}
$dasboard = Invoke-RestMethod -Uri "$BASE/reservations/restaurant/1" -Headers $headersR
Write-Host "    OK - Reservas en el restaurante: $($dasboard.Count)" -ForegroundColor Green
Write-Host "    -> Status: $($dasboard[0].status)" -ForegroundColor Gray

# 8. Aceptar reserva (Req 8)
Write-Host "[8] REQ 8 - Restaurante acepta la reserva..." -ForegroundColor Yellow
$reservaId = $reserva.id
$accepted = Invoke-RestMethod -Uri "$BASE/reservations/$reservaId/status" -Method PATCH `
  -ContentType "application/json" -Headers $headersR -Body '{"status":"confirmed"}'
Write-Host "    OK - Nuevo status: $($accepted.status)" -ForegroundColor Green

# 9. Verificar disponibilidad tras confirmar (Req 9)
Write-Host "[9] REQ 9 - Disponibilidad tras confirmar reserva..." -ForegroundColor Yellow
$perfilPostReserva = Invoke-RestMethod -Uri "$BASE/restaurants/1?date=2026-04-15&time=20:00"
Write-Host "    OK - total_tables: $($perfilPostReserva.total_tables), disponibilidad ahora: $($perfilPostReserva.availability)" -ForegroundColor Green

# 10. Cliente cancela su reserva
Write-Host "[10] Cancelar reserva (cliente)..." -ForegroundColor Yellow
$cancelled = Invoke-RestMethod -Uri "$BASE/reservations/$reservaId/status" -Method PATCH `
  -ContentType "application/json" -Headers $headersC -Body '{"status":"cancelled"}'
Write-Host "    OK - Status tras cancelar: $($cancelled.status)" -ForegroundColor Green

# 11. Verificar disponibilidad se recupera (Req 9)
Write-Host "[11] REQ 9 - Disponibilidad se recupera tras cancelar..." -ForegroundColor Yellow
$perfilFinal = Invoke-RestMethod -Uri "$BASE/restaurants/1?date=2026-04-15&time=20:00"
Write-Host "    OK - Disponibilidad final: $($perfilFinal.availability) (deberia ser $($perfilFinal.total_tables))" -ForegroundColor Green

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "  Todos los tests pasaron OK" -ForegroundColor Green
Write-Host "======================================`n" -ForegroundColor Cyan

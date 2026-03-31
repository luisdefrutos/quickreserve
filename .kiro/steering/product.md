---
inclusion: always
---

# QuickReserve — Product Overview

## Purpose

QuickReserve is an online restaurant reservation platform that connects diners (Clients) with registered restaurants. It removes phone calls from the reservation process, giving clients real-time availability data and giving restaurants a centralized dashboard to manage bookings.

## Target Users

| Actor | Role |
|-------|------|
| **Client** | End user who searches restaurants, checks availability, and creates / cancels reservations |
| **Restaurant** | Hospitality business that registers its profile, configures capacity and hours, then accepts or cancels reservations |
| **System** | Automated logic that validates availability, prevents overbooking, and persists all data |

## Key Features

1. **Restaurant discovery** — browse all restaurants with live search / filter by name
2. **Availability check** — real-time open-table count per restaurant, date, and time slot
3. **Reservation creation** — authenticated clients book a table; system blocks if capacity is full
4. **Reservation lifecycle** — pending → confirmed (restaurant accepts) → cancelled (either party)
5. **Client dashboard** — view and cancel personal reservations
6. **Restaurant dashboard** — view, filter (by date/status), accept, and cancel all incoming reservations
7. **Restaurant self-service** — register, edit profile, configure tables and opening hours
8. **In-app notifications** — toast messages for successful/failed operations (no email/SMS in v1)

## Business Rules

- A reservation is created with status **pending**; available tables are NOT decremented until the restaurant **confirms** it
- Available tables = `total_tables − COUNT(confirmed reservations for same restaurant + date + time)`
- Either party (Client or Restaurant) may cancel a reservation at any time (no time-window restriction in v1)
- Only the restaurant owner may accept / cancel reservations from the dashboard
- A client may only cancel their own reservations

## Out of Scope (v1)

- Email / SMS notifications
- Reservation modifications (cancel + rebook instead)
- Multiple restaurants per owner account
- Payment processing
- Review / rating system

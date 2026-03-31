# QuickReserve — Feature Spec Requirements

> Generated from: `requirements.md` (original Spanish document)
> Workflow: Requirements-First
> Notation: EARS (Easy Approach to Requirements Syntax)

---

## 1. User Authentication

### 1.1 Client Registration

WHEN a visitor submits the registration form with a valid email, password, and role CLIENT
THE SYSTEM SHALL create a new user account with hashed password and return a JWT token

WHEN a visitor submits an email address that is already registered
THE SYSTEM SHALL reject the request with error "Email already registered"

WHEN a visitor submits a registration form with invalid or missing required fields
THE SYSTEM SHALL return validation errors identifying each invalid field

### 1.2 Restaurant Registration

WHEN a restaurant owner submits the registration form with a valid email, password, and role RESTAURANT
THE SYSTEM SHALL create a new user account with hashed password and return a JWT token

### 1.3 Login

WHEN a registered user submits valid email and password credentials
THE SYSTEM SHALL return a JWT Bearer token containing the user's ID, email, and role

WHEN a user submits incorrect email or password
THE SYSTEM SHALL return a 401 Unauthorized error

### 1.4 Protected Routes

WHEN a request is made to a protected endpoint without a valid JWT token
THE SYSTEM SHALL reject the request with 401 Unauthorized

WHEN a CLIENT-role user attempts to access a RESTAURANT-only endpoint
THE SYSTEM SHALL reject the request with 403 Forbidden

---

## 2. Restaurant Search (REQ-1)

### 2.1 List All Restaurants

WHEN a user navigates to the restaurant list page
THE SYSTEM SHALL display all registered restaurants with their name and location

WHEN there are no registered restaurants in the platform
THE SYSTEM SHALL display a message indicating no restaurants are available

### 2.2 Search and Filter

WHEN a user enters search text in the search field
THE SYSTEM SHALL filter the restaurant list to show only restaurants whose name or location contains the search text (case-insensitive)

WHEN no restaurants match the search criteria
THE SYSTEM SHALL display a message indicating no results were found

---

## 3. Restaurant Profile (REQ-2)

### 3.1 View Profile

WHEN a user selects a restaurant from the list
THE SYSTEM SHALL display the restaurant's full profile including name, location, and opening hours

### 3.2 Real-Time Availability

WHEN a user provides a date and time on the restaurant detail page
THE SYSTEM SHALL calculate and display the number of available tables for that slot

WHEN the available table count reaches zero for a given date and time
THE SYSTEM SHALL indicate that the time slot is fully booked and disable the reservation button

---

## 4. Reservation Creation (REQ-3 & REQ-9)

### 4.1 Availability Validation

WHEN a CLIENT submits a new reservation request with restaurant, date, time, and party size
THE SYSTEM SHALL verify that at least one table is available (total_tables − COUNT of confirmed reservations for same restaurant + date + time ≥ 1)

WHEN available tables is zero for the requested slot
THE SYSTEM SHALL reject the reservation with a message indicating no tables are available

### 4.2 Create Reservation

WHEN availability is confirmed
THE SYSTEM SHALL create a reservation with status PENDING and store: restaurant_id, client_id, date, time, party_size, unique_id, created_at

WHEN the reservation is saved successfully
THE SYSTEM SHALL redirect the client to their reservations list and show a success notification

---

## 5. Client Reservation Management (REQ-4)

### 5.1 View My Reservations

WHEN a logged-in CLIENT navigates to "My Reservations"
THE SYSTEM SHALL display all their reservations with restaurant name, date, time, party size, and current status

### 5.2 Cancel by Client

WHEN a CLIENT requests to cancel one of their own reservations (regardless of status)
THE SYSTEM SHALL change the reservation status to CANCELLED and update availability

WHEN a CLIENT attempts to cancel a reservation that does not belong to them
THE SYSTEM SHALL reject the request with 403 Forbidden

### 5.3 Status Notifications

WHEN a restaurant confirms a client's reservation
THE SYSTEM SHALL display an in-app notification informing the client that their reservation was confirmed

WHEN a restaurant cancels a client's reservation
THE SYSTEM SHALL display an in-app notification informing the client that their reservation was cancelled

---

## 6. Restaurant Registration & Profile (REQ-5 & REQ-6)

### 6.1 Create Restaurant Profile

WHEN a RESTAURANT-role user completes the restaurant creation form with name, location, total_tables, and opening_hours
THE SYSTEM SHALL create a restaurant profile linked to the authenticated owner

WHEN required fields are missing or invalid
THE SYSTEM SHALL return validation errors for each invalid field

### 6.2 Update Restaurant Profile

WHEN a RESTAURANT owner submits an updated profile (name, location, total_tables, opening_hours)
THE SYSTEM SHALL save the changes immediately and reflect them in the public restaurant list

WHEN a RESTAURANT user attempts to edit a restaurant they do not own
THE SYSTEM SHALL reject the request with 403 Forbidden

---

## 7. Restaurant Reservation Dashboard (REQ-7 & REQ-8)

### 7.1 View Reservations

WHEN a RESTAURANT owner navigates to the reservations tab in their dashboard
THE SYSTEM SHALL display all reservations for their restaurant ordered chronologically by date and time

WHEN the restaurant owner applies a date filter
THE SYSTEM SHALL show only reservations matching the selected date

WHEN the restaurant owner applies a status filter
THE SYSTEM SHALL show only reservations with the selected status (pending / confirmed / cancelled)

### 7.2 Accept Reservation

WHEN a RESTAURANT owner clicks "Accept" on a PENDING reservation
THE SYSTEM SHALL change the reservation status to CONFIRMED, record the status_changed_at timestamp, and recalculate availability

### 7.3 Cancel Reservation

WHEN a RESTAURANT owner clicks "Cancel" on a PENDING or CONFIRMED reservation
THE SYSTEM SHALL change the reservation status to CANCELLED, record the status_changed_at timestamp, and recalculate availability

WHEN a RESTAURANT user attempts to change the status of a reservation belonging to another restaurant
THE SYSTEM SHALL reject the request with 403 Forbidden

---

## 8. Availability Calculation (REQ-9)

WHEN calculating availability for a restaurant at a given date and time
THE SYSTEM SHALL apply the formula: available = total_tables − COUNT(reservations WHERE status = CONFIRMED AND restaurant_id = X AND date = D AND time = T)

WHEN a reservation transitions from CONFIRMED to CANCELLED
THE SYSTEM SHALL immediately recalculate and reflect the updated availability

---

## 9. Data Persistence (REQ-10)

WHEN any user, restaurant, or reservation record is created or updated
THE SYSTEM SHALL persist the change to the SQLite database before returning a response

WHEN a storage error occurs
THE SYSTEM SHALL log the error and return a 500 Internal Server Error with an appropriate message

---

## Non-Functional Requirements

### Performance (RNF-1)
- Restaurant list load: < 2 seconds under normal load
- Reservation creation: < 3 seconds end-to-end
- Restaurant profile load: < 1.5 seconds

### Availability (RNF-2)
- Target uptime: 99.5% monthly
- Maximum recovery time: 30 minutes

### Security
- Passwords must be stored as bcrypt hashes (min salt rounds: 10)
- JWT tokens must expire after 24 hours
- All write operations on owned resources must verify ownership before executing
- Input validation must be applied to all incoming DTOs

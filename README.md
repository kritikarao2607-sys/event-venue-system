# Event Venue and Registration Management System
An event operations portal for managing venues, events, speakers, sessions and attendee registrations.
It prevents venue and speaker double-booking and enforces event capacity.
**Stack:** Angular (frontend) · Spring Boot REST API (backend) · MySQL (database)
## Project structure
```
event-project/
├── venue-backend/    Spring Boot API (controllers, services, repositories, entities)
├── venue-frontend/   Angular app (pages, services, models)
└── schema.sql        MySQL schema and sample data
```
## Prerequisites
- 
Java JDK 21
- 
Node.js LTS and Angular CLI (`npm install -g @angular/cli`)
- 
MySQL Server 8 and MySQL Workbench
## Setup
### 1. Database
Create the database in MySQL Workbench:
```sql
CREATE DATABASE event_venue_db;
```
Optionally run `schema.sql` to create the tables and load sample data. Spring Boot also creates the tables automatically on first run.
### 2. Backend
```
cd venue-backend
```
Copy `src/main/resources/application.properties.example` to `application.properties` and set your own MySQL username and password. Then run:
```
.\mvnw spring-boot:run
```
The API runs on http://localhost:8080
### 3. Frontend
```
cd venue-frontend
npm install
ng serve
```
Open http://localhost:4200
## API endpoints
All endpoints return JSON. Errors return `{ "status", "message", "timestamp" }`, plus `errors` for field validation.
| Resource | Method | Path | Notes |
|---|---|---|---|
| Venues | GET | `/api/venues?search=` | List, optional search by name or city |
| | GET | `/api/venues/{id}` | One venue |
| | POST | `/api/venues` | Create (409 if code exists) |
| | PUT | `/api/venues/{id}` | Update |
| | DELETE | `/api/venues/{id}` | Delete (409 if it has sessions) |
| Events | GET | `/api/events?search=` | List, optional search by name |
| | GET | `/api/events/upcoming` | Events starting today or later |
| | GET | `/api/events/{id}` | One event |
| | POST | `/api/events` | Create (400 if end date is before start date) |
| | PUT | `/api/events/{id}` | Update (400 if sessions fall outside new dates) |
| | DELETE | `/api/events/{id}` | Delete (409 if it has sessions or registrations) |
| Speakers | GET | `/api/speakers?search=` | List, optional search by name or expertise |
| | GET | `/api/speakers/{id}` | One speaker |
| | POST | `/api/speakers` | Create (409 if email exists) |
| | PUT | `/api/speakers/{id}` | Update |
| | DELETE | `/api/speakers/{id}` | Delete (409 if it has sessions) |
| Sessions | GET | `/api/sessions?eventId=` | List, optional filter by event |
| | GET | `/api/sessions/{id}` | One session |
| | POST | `/api/sessions` | Create (409 on venue or speaker clash) |
| | PUT | `/api/sessions/{id}` | Update (same checks) |
| | DELETE | `/api/sessions/{id}` | Delete |
| Registrations | GET | `/api/registrations?eventId=&search=` | List, filter by event or search |
| | GET | `/api/registrations/{id}` | One registration |
| | GET | `/api/registrations/count?eventId=` | Active (confirmed) count |
| | POST | `/api/registrations` | Create (409 if event full or email already registered) |
| | PUT | `/api/registrations/{id}` | Update |
| | PUT | `/api/registrations/{id}/cancel` | Cancel (frees a seat) |
| | DELETE | `/api/registrations/{id}` | Delete |
## Business rules
- 
**No clashes:** a venue or speaker cannot have two sessions that overlap in time.
- 
**Session checks:** a session must end after it starts, sit within its event's dates, and not exceed the venue's capacity.
- 
**Capacity:** confirmed registrations cannot exceed the event's max capacity. Cancelled registrations do not count.
- 
**Unique keys:** venue code, event code and speaker email are unique. An email can register only once per event.
- 
**Safe deletes:** venues, speakers and events in use cannot be deleted.
- 
**Closed events:** cancelled or completed events do not accept registrations.
## Out of scope
Ticket payment, QR scanning, email campaigns and authentication.

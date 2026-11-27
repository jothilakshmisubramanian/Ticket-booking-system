# Implementation Plan: Train Ticket Booking System REST API

## 1. Architecture & Constraints
- **Style:** Strict functional CommonJS (`require` / `module.exports`). Zero `class`, `this.`, `new` on custom types, or prototype manipulation.
- **Dependencies:** Only `express` and `dotenv` in `package.json`. Built-in Node.js `crypto` used for `scryptSync`, `randomBytes`, `randomUUID`, `createHmac`, and `timingSafeEqual`.
- **Storage:** In-memory arrays exported directly from `src/models/*.model.js` with zero logic or functions inside model files.
- **Response Envelope:**
  - Success: `{ "success": true, "message": "...", "data": ... }`
  - Error: `{ "success": false, "message": "...", "errors": [...] }` (with `errors` omitted when not applicable)

## 2. File Tree
```text
day48-m4-backend-app/ (workspace root)
├── index.js
├── package.json
├── .env
├── .env.example
├── .gitignore
└── src/
    ├── config/
    │   ├── server.config.js
    │   └── app.config.js
    ├── models/
    │   ├── user.model.js
    │   ├── train.model.js
    │   ├── booking.model.js
    │   ├── refund.model.js
    │   └── announcement.model.js
    ├── services/
    │   ├── user.service.js
    │   ├── train.service.js
    │   ├── booking.service.js
    │   ├── refund.service.js
    │   └── announcement.service.js
    ├── controllers/
    │   ├── user.controller.js
    │   ├── train.controller.js
    │   ├── booking.controller.js
    │   ├── refund.controller.js
    │   └── announcement.controller.js
    ├── middlewares/
    │   ├── validation.middleware.js
    │   └── auth.middleware.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── user.routes.js
    │   ├── train.routes.js
    │   ├── booking.routes.js
    │   ├── refund.routes.js
    │   ├── announcement.routes.js
    │   └── index.routes.js
    ├── security/
    │   └── auth.security.js
    └── utils/
        ├── error.utils.js
        └── response.utils.js
```

## 3. Domain Data Shapes
- **User:** `{ id, name, email, phone, passwordHash, salt, role ("customer" | "admin"), createdAt }`
- **Train:** `{ id, trainNumber, name, source, destination, departureTime, arrivalTime, runningDays ([0..6]), totalSeats, farePerSeat, status ("ACTIVE" | "INACTIVE"), createdAt, updatedAt }`
- **Booking:** `{ id, pnr (10-char alphanumeric), userId, trainId, travelDate ("YYYY-MM-DD"), passengers: [{ name, age, gender, seatNumber }], totalFare, status ("CONFIRMED" | "CANCELLED"), refundStatus ("NONE" | "PENDING" | "APPROVED" | "REJECTED"), bookedAt, cancelledAt }`
- **Refund:** `{ id, bookingId, userId, amount, status ("PENDING" | "APPROVED" | "REJECTED"), requestedAt, processedAt, processedBy, remarks }`
- **Announcement:** `{ id, title, message, trainId (optional), createdBy, createdAt, updatedAt }`

## 4. API Endpoints (mounted under `/api`)
| Method | Path | Access | Controller / Handler |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `auth.security.register` |
| POST | `/api/auth/login` | Public | `auth.security.login` |
| GET | `/api/users/profile` | Customer, Admin | `user.controller.getProfile` |
| GET | `/api/trains` | Customer, Admin | `train.controller.searchTrains` |
| GET | `/api/trains/:id` | Customer, Admin | `train.controller.getTrainById` |
| POST | `/api/trains` | Admin | `train.controller.createTrain` |
| PUT | `/api/trains/:id` | Admin | `train.controller.updateTrain` |
| DELETE | `/api/trains/:id` | Admin | `train.controller.deleteTrain` |
| POST | `/api/bookings` | Customer | `booking.controller.createBooking` |
| GET | `/api/bookings/my` | Customer | `booking.controller.getMyBookings` |
| GET | `/api/bookings/:id` | Customer (own), Admin | `booking.controller.getBookingById` |
| GET | `/api/bookings/pnr/:pnr` | Customer (own), Admin | `booking.controller.getBookingByPnr` |
| PATCH | `/api/bookings/:id/cancel` | Customer | `booking.controller.cancelBooking` |
| GET | `/api/bookings` | Admin | `booking.controller.getAllBookings` |
| GET | `/api/refunds/my` | Customer | `refund.controller.getMyRefunds` |
| GET | `/api/refunds` | Admin | `refund.controller.getAllRefunds` |
| PATCH | `/api/refunds/:id/process` | Admin | `refund.controller.processRefund` |
| GET | `/api/announcements` | Public | `announcement.controller.getAnnouncements` |
| POST | `/api/announcements` | Admin | `announcement.controller.createAnnouncement` |
| PUT | `/api/announcements/:id` | Admin | `announcement.controller.updateAnnouncement` |
| DELETE | `/api/announcements/:id` | Admin | `announcement.controller.deleteAnnouncement` |

# Task List: Train Ticket Booking System

- [x] **Phase 1 — Scaffold:** `package.json`, `.env`, `.env.example`, `.gitignore`, `src/config/*`, `src/utils/*`, `index.js`; installed `express` and `dotenv`; verified server boots on `PORT` 3000 and returns 404 JSON envelope.
- [x] **Phase 2 — Models + Security + Auth Routes:** All 5 model files, `user.service.js`, `user.controller.js`, `validation.middleware.js`, `auth.middleware.js`, `auth.security.js`, `auth.routes.js`, `user.routes.js`, `index.routes.js`; verified register/login and token auth.
- [x] **Phase 3 — Trains:** `train.service.js`, `train.controller.js`, `train.routes.js`; verified admin CRUD, unique `trainNumber`, deletion guard, and search with `availableSeats`.
- [x] **Phase 4 — Bookings & Profile:** `booking.service.js`, `booking.controller.js`, `booking.routes.js`, and user profile integration; verified seat assignment, double-booking prevention, ownership checks, PNR lookup, and admin filtering.
- [x] **Phase 5 — Cancellation + Refunds:** Cancellation flow in `booking.service.js`, `refund.service.js`, `refund.controller.js`, `refund.routes.js`, and profile refund history; verified refund percentages (90% / 50%), admin approval/rejection, and 409 double-process guard.
- [x] **Phase 6 — Announcements & Cleanup:** `announcement.service.js`, `announcement.controller.js`, `announcement.routes.js`, and full acceptance audit (`class `, `this.`, naming, model purity, no leaked secrets).
- [x] **Phase 7 — End-to-End Verification:** Ran full smoke test script using Node's built-in `fetch` covering the entire customer/admin lifecycle and produced the final Walkthrough artifact.

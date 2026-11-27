# Walkthrough: Train Ticket Booking System REST API

## How to Run
1. Ensure dependencies are installed (`express` and `dotenv` only):
   ```bash
   npm install
   ```
2. Configure `.env` (already created at project root):
   ```env
   PORT=3000
   TOKEN_SECRET=super-secret-train-booking-hmac-key-change-me
   TOKEN_EXPIRY_MINUTES=60
   ADMIN_REGISTRATION_KEY=ADMIN_SECRET_2026
   ```
3. Start the server:
   ```bash
   npm start
   ```

## Sample Requests

### 1. Register Customer & Admin
```bash
# Customer
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Priya Sharma","email":"priya@rail.com","phone":"9876543211","password":"Password@1"}'

# Admin (requires ADMIN_REGISTRATION_KEY)
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Station Master","email":"admin@rail.com","phone":"9876543210","password":"Password@1","role":"admin","adminKey":"ADMIN_SECRET_2026"}'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@rail.com","password":"Password@1"}'
```

### 3. Admin Creates Train
```bash
curl -X POST http://localhost:3000/api/trains \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"trainNumber":"12951","name":"Mumbai Rajdhani","source":"Mumbai Central","destination":"New Delhi","departureTime":"17:00","arrivalTime":"08:30","runningDays":[0,1,2,3,4,5,6],"totalSeats":50,"farePerSeat":2500}'
```

### 4. Customer Searches Trains & Books Ticket
```bash
curl "http://localhost:3000/api/trains?source=mumbai%20central&destination=new%20delhi&travelDate=2026-12-28" \
  -H "Authorization: Bearer <CUSTOMER_TOKEN>"

curl -X POST http://localhost:3000/api/bookings \
  -H "Authorization: Bearer <CUSTOMER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"trainId":"<TRAIN_ID>","travelDate":"2026-12-28","passengers":[{"name":"Priya Sharma","age":29,"gender":"F","seatNumber":2},{"name":"Aarav Sharma","age":7,"gender":"M"}]}'
```

### 5. Customer Cancels & Admin Approves Refund
```bash
curl -X PATCH http://localhost:3000/api/bookings/<BOOKING_ID>/cancel \
  -H "Authorization: Bearer <CUSTOMER_TOKEN>"

curl -X PATCH http://localhost:3000/api/refunds/<REFUND_ID>/process \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"decision":"APPROVED","remarks":"Approved within policy"}'
```

### 6. Customer Profile & Public Announcements
```bash
curl http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer <CUSTOMER_TOKEN>"

curl http://localhost:3000/api/announcements
```

## Verification Results
- **Code Audit:** Verified all 29 files in `src/` follow `scenario.folderName.js`, zero matches for `class ` or `this.`, and `package.json` depends only on `express` and `dotenv`.
- **End-to-End Smoke Test:** Verified 404 envelope, admin/customer registration & key guard (`403`), login token issuance, train CRUD & duplicate number guard (`409`), train search & `availableSeats`, preferred + auto seat assignment, double-booking prevention (`409`), PNR & ownership check (`403`), cancellation refund tiers (`90%` when `> 24h`, `50%` when `<= 24h`), admin refund approval & double-process guard (`409`), profile history, and announcement CRUD.

## Assumptions
- **Workspace root:** Created `index.js`, `package.json`, `.env`, and `src/` directly in the active workspace root (`day48-m4-backend-app/`) as instructed by *"Create all files directly in the workspace"*.
- **Running days default:** When `runningDays` is omitted on `POST /api/trains`, the train defaults to running daily (`[0, 1, 2, 3, 4, 5, 6]`).
- **Departure timestamp comparison:** `travelDate` (`YYYY-MM-DD`) and `departureTime` (`HH:mm`) are evaluated in the server's local timezone for departure and 24-hour refund cutoff calculations.
- **Admin vs. Customer train listing:** `GET /api/trains` returns only `ACTIVE` trains to customers, while admins see all trains (with optional `status=ACTIVE|INACTIVE` filtering) so a single endpoint serves both customer search and admin listing.
- **Strict input validation:** `validation.middleware.js` rejects unknown fields in `body`, `params`, and `query` with `400` and trims string inputs before testing RegEx rules.

# Volcano Co. Ltd – Fleet Management System (VCFMS)

A full-stack web application for managing vehicles, drivers, clients, bookings, and maintenance.

---

## Folder Structure

```
VCFMS_Project/
├── backend-project/            Node.js + Express + MySQL API
│   ├── server.js               Entry point – Express app & middleware
│   ├── db.js                   MySQL connection pool (mysql2)
│   ├── database.sql            Run this to create the VCFMS database
│   ├── .env                    Environment variables (DB credentials)
│   ├── package.json
│   └── routes/
│       ├── auth.js             POST /api/auth/login, /logout, GET /me
│       ├── vehicles.js         GET, POST /api/vehicles
│       ├── drivers.js          GET, POST /api/drivers
│       ├── clients.js          GET, POST /api/clients
│       ├── bookings.js         GET, POST, PUT, DELETE /api/bookings
│       │                       GET /api/bookings/report/monthly
│       └── maintenance.js      GET, POST /api/maintenance
│
└── frontend-project/           React.js + Tailwind CSS
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js            React entry point
        ├── index.css           Tailwind directives
        ├── App.js              Root component + auth routing
        ├── api.js              Axios instance (baseURL + credentials)
        └── components/
            ├── Login.jsx       Session-based login form
            ├── Sidebar.jsx     Navigation sidebar
            ├── Dashboard.jsx   Summary stats
            ├── Vehicles.jsx    Register vehicles (INSERT + list)
            ├── Drivers.jsx     Enroll drivers (INSERT + list)
            ├── Clients.jsx     Add clients (INSERT + list)
            ├── Bookings.jsx    Full CRUD + fare preview + double-booking guard
            ├── Maintenance.jsx Record maintenance (INSERT + list)
            └── Report.jsx      Monthly booking report (printable)
```

---

## Setup & Run

### Step 1 – Database
Open MySQL Workbench (or CLI) and run:
```
source backend-project/database.sql
```
This creates the `VCFMS` database with all tables and a default admin user.

### Step 2 – Backend
```bash
cd backend-project
npm install
# Edit .env – set DB_HOST, DB_USER, DB_PASSWORD
npm start
# API runs at http://localhost:5000
```

### Step 3 – Frontend
```bash
cd frontend-project
npm install
npm start
# App runs at http://localhost:3000
```

---

## Default Login
| Username | Password |
|----------|----------|
| admin    | admin123 |

---

## Fare Table
| Vehicle Type | Base Fare (RWF/day) | Extra KM (RWF/km) | Insurance (RWF) |
|---|---|---|---|
| Sedan | 25,000 | 500 | 2,000 |
| Minibus | 60,000 | 800 | 5,000 |
| Cargo Truck | 80,000 | 1,200 | 8,000 |
| SUV | 45,000 | 700 | 3,500 |

**Fare formula:** `(days × base_fare) + (km × extra_km_charge) + insurance_fee`

---

## Features
- Secure session-based login – only authorized staff can access
- Vehicle registration with auto fare assignment by type
- Driver enrollment with license expiry warnings
- Client database management
- Booking management with **double-booking prevention**
- **Automatic fare calculation** shown live before saving
- Full CRUD on Bookings (Create, Read, Update, Delete)
- Vehicle status updates automatically (Available / Booked / Under Maintenance)
- Maintenance records with overdue alerts
- Monthly fleet booking report with totals (printable)

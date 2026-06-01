# HAMS Backend — Express + MongoDB
### Haile Atsebeha Garage Management System API

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create .env file (copy from .env.example)
cp .env.example .env

# 3. Edit .env — set your MongoDB URI:
MONGODB_URI=mongodb://localhost:27017/hams_garage
JWT_SECRET=your_secret_here

# 4. Seed the database with demo data
npm run seed

# 5. Start development server
npm run dev

# API is live at:
http://localhost:5000/api
```

---

## 🔑 Demo Login Credentials (after seeding)

| Role     | Email               | Password |
|----------|---------------------|----------|
| Manager  | manager@hams.et     | pass123  |
| Customer | abebe@hams.et       | pass123  |
| Mechanic | dawit@hams.et       | pass123  |

---

## 📁 Project Structure

```
src/
├── server.js              # Express app entry point
├── config/
│   ├── db.js              # MongoDB connection
│   ├── seed.js            # Database seeder
│   └── api.frontend.js    # Copy to React → src/services/api.js
├── middleware/
│   ├── auth.js            # JWT protect + authorize
│   └── error.js           # Global error handler
├── models/
│   ├── User.js            # Customer / Mechanic / Manager
│   ├── Mechanic.js        # Mechanic profile (linked to User)
│   ├── Vehicle.js         # Customer vehicles
│   ├── Service.js         # Garage services + pricing
│   ├── Task.js            # Repair tasks + history + material requests
│   ├── Appointment.js     # Booking appointments
│   └── Notification.js    # In-app notifications
├── controllers/
│   ├── authController.js
│   ├── mechanicController.js
│   ├── vehicleController.js
│   ├── serviceController.js
│   ├── taskController.js
│   ├── appointmentController.js
│   ├── notificationController.js
│   └── reportController.js
└── routes/
    ├── authRoutes.js
    ├── userRoutes.js
    ├── mechanicRoutes.js
    ├── vehicleRoutes.js
    ├── serviceRoutes.js
    ├── taskRoutes.js
    ├── appointmentRoutes.js
    ├── notificationRoutes.js
    └── reportRoutes.js
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint            | Access  | Description          |
|--------|---------------------|---------|----------------------|
| POST   | /api/auth/register  | Public  | Customer register     |
| POST   | /api/auth/login     | Public  | Login (all roles)     |
| GET    | /api/auth/me        | Private | Get logged-in user    |
| PUT    | /api/auth/profile   | Private | Update profile        |
| PUT    | /api/auth/password  | Private | Change password       |

### Tasks
| Method | Endpoint                                  | Access           |
|--------|-------------------------------------------|------------------|
| GET    | /api/tasks                                | All roles        |
| POST   | /api/tasks                                | Manager          |
| GET    | /api/tasks/:id                            | All roles        |
| PATCH  | /api/tasks/:id/status                     | Mechanic/Manager |
| PATCH  | /api/tasks/:id/confirm-stage              | Mechanic         |
| PATCH  | /api/tasks/:id/notes                      | Mechanic         |
| POST   | /api/tasks/:id/material-request           | Mechanic         |
| PATCH  | /api/tasks/:id/material-request/:reqId    | Manager          |
| PATCH  | /api/tasks/:id/approve                    | Manager          |

### Other Routes
- `GET/POST /api/vehicles` — Vehicle management
- `GET/POST/PATCH /api/appointments` — Appointment booking
- `GET/POST/DELETE /api/mechanics` — Mechanic management (manager)
- `GET/POST/PATCH /api/services` — Service catalog
- `GET/PATCH /api/notifications` — Notifications
- `GET /api/reports/overview` — Manager analytics
- `GET /api/reports/customer` — Customer report

---

## 🔗 Connect to React Frontend

1. Copy `src/config/api.frontend.js` → `hams-react/src/services/api.js`
2. Create `hams-react/.env`:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```
3. Import and use in your components:
   ```js
   import { authAPI, taskAPI } from '../services/api';

   // Login
   const { token, user } = await authAPI.login({ email, password });

   // Get tasks
   const { tasks } = await taskAPI.getAll();
   ```

---

## 🛠 Tech Stack

- **Node.js** + **Express 4** — REST API
- **MongoDB** + **Mongoose 8** — Database & ODM
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **morgan** — HTTP request logging
- **cors** — Cross-origin support

---

*HAMS — Haile Atsebeha Garage · AAiT 2026*

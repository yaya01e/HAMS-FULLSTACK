# HAMS — Haile Atsebeha Garage Management System
### Full Stack: React + Express + MongoDB | AAiT 2026

---

## 📁 Project Structure

```
HAMS-FullStack/
├── package.json          ← Root: run both servers together
├── frontend/             ← React 18 app
│   ├── .env              ← REACT_APP_API_URL=http://localhost:5000/api
│   ├── src/
│   │   ├── services/api.js       ← All API calls
│   │   ├── context/AppContext.js ← Global state
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── customer/CustomerPortal.jsx
│   │   │   ├── mechanic/MechanicPortal.jsx
│   │   │   └── manager/ManagerPortal.jsx
│   │   └── components/  ← Sidebar, Topbar, Modal, Tracker, Car3D...
└── backend/              ← Express + MongoDB
    ├── .env              ← MONGODB_URI, JWT_SECRET, PORT
    └── src/
        ├── server.js
        ├── models/       ← User, Mechanic, Vehicle, Service, Task...
        ├── controllers/
        ├── routes/
        └── config/seed.js
```

---

## 🚀 Quick Start

### Step 1 — Install all dependencies
```bash
cd HAMS-FullStack
npm run install:all
```

### Step 2 — Configure backend
```bash
# backend/.env is already set with defaults:
# MONGODB_URI=mongodb://localhost:27017/hams_garage
# JWT_SECRET=hams_super_secret_jwt_key_change_in_production
# PORT=5000
```
Make sure MongoDB is running on your machine.

### Step 3 — Seed the database
```bash
npm run seed
```

### Step 4 — Run both servers
```bash
npm run dev
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

## 👤 Demo Login Credentials

| Role     | Email              | Password |
|----------|--------------------|----------|
| Manager  | manager@hams.et    | pass123  |
| Customer | abebe@hams.et      | pass123  |
| Mechanic | dawit@hams.et      | pass123  |

---

## ✨ Features

### Customer
- Dashboard with 3D animated car + active repair status
- Live repair progress tracker (stage-by-stage)
- Assigned mechanic info and contact
- Book appointments
- Service history and cost report
- Real-time notifications

### Mechanic
- View all assigned tasks
- Full vehicle + customer detail per task
- Update task status (Pending → In Progress → Testing → Complete)
- Confirm stage completion (pass to next stage)
- Submit material/parts requests to manager
- Mechanic notes per task
- Notepad + customer contact list

### Manager
- Full garage overview dashboard
- All tasks with filters
- Create and assign service orders
- Approve/reject material requests
- Add/remove mechanics (with ID, phone, specialist)
- Add/deactivate services
- Approve finished tasks and notify customers
- Manage appointments (confirm/cancel/assign)

---

## 🛠 Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6, CSS Vars |
| State     | useReducer + Context API            |
| Backend   | Node.js, Express.js                 |
| Database  | MongoDB + Mongoose                  |
| Auth      | JWT (jsonwebtoken + bcryptjs)       |
| API       | REST (fetch)                        |

---

*Haile Atsebeha Garage · Bole Sub-city, Addis Ababa, Ethiopia · AAiT 2026*

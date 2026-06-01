# HAMS — Haile Atsebeha Garage Management System
### React Frontend | AAiT 2026

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start

# 3. Open in browser
http://localhost:3000
```

---

## 👤 Demo Logins

| Role     | Username     | Password | Route        |
|----------|--------------|----------|--------------|
| Customer | `customer1`  | `pass123`| `/customer`  |
| Mechanic | `dawit_h`    | `pass123`| `/mechanic`  |
| Manager  | `haile_mgr`  | `pass123`| `/manager`   |

---

## 📁 Project Structure

```
src/
├── App.jsx                        # Router + protected routes
├── index.js                       # React entry point
├── styles/
│   └── global.css                 # Shared futuristic dark theme
├── context/
│   └── AppContext.js              # Global state (useReducer)
├── data/
│   └── store.js                   # Initial data + helpers
├── components/
│   ├── Car3D.jsx                  # Animated SVG car illustration
│   ├── Chip.jsx                   # Status & priority chips
│   ├── Modal.jsx                  # Reusable modal
│   ├── SceneBackground.jsx        # Animated background + particles
│   ├── Sidebar.jsx                # Collapsible nav sidebar
│   ├── Toast.jsx                  # Toast notifications
│   ├── Topbar.jsx                 # Top navigation bar
│   └── Tracker.jsx                # Stage progress tracker
└── pages/
    ├── Login.jsx                  # Role-based login
    ├── customer/
    │   └── CustomerPortal.jsx     # Customer dashboard (5 pages)
    ├── mechanic/
    │   └── MechanicPortal.jsx     # Mechanic dashboard (4 pages)
    └── manager/
        └── ManagerPortal.jsx      # Manager dashboard (8 pages)
```

---

## ✨ Features by Role

### 👤 Customer Portal
- **Dashboard** — Active repair with 3D car, mechanic info, notifications
- **My Vehicles** — Registered vehicles + full service history
- **Live Progress** — Real-time stage tracker with timeline
- **Book Appointment** — Schedule new service visits
- **My Report** — Cost breakdown and service history report

### 🔧 Mechanic Portal
- **My Tasks** — All assigned jobs with progress bars and quick actions
- **Task Detail** — Full vehicle info, customer contact, work notes, activity log
- **Material Requests** — Submit parts requests to manager, track approval status
- **Notepad** — Personal notes + customer phone contacts

### 👔 Manager Portal
- **Overview** — Live stats, workload, activity feed, approval alerts
- **All Tasks** — Filterable table of every job in the system
- **Assign Task** — Create service orders, assign to mechanics
- **Material Requests** — Approve or reject mechanic parts requests
- **Mechanics** — Add/remove mechanics (ID, phone, specialist required)
- **Services** — Add/deactivate offered services and pricing
- **Approvals** — Review completed jobs, approve and notify customers
- **Appointments** — Confirm, cancel, and convert bookings to tasks

---

## 🛠 Tech Stack

- **React 18** — UI library
- **React Router v6** — Client-side routing
- **useReducer + Context** — Global state management (no Redux needed)
- **CSS Variables** — Futuristic dark glassmorphic theme
- **SVG animations** — 3D car illustrations with scan effects

---

## 📦 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-scripts": "5.0.1",
  "react-router-dom": "^6.22.3"
}
```

---

*Haile Atsebeha Garage · Bole Sub-city, Addis Ababa, Ethiopia*

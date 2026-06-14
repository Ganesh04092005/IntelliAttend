# IntelliAttend 📋

An intelligent attendance management system with AI-powered risk profiling, QR-based session check-ins, and role-based dashboards for admins, teachers, and students.

---

## ✨ Features

- **Role-based access** — Admin, Teacher, and Student dashboards
- **QR code attendance** — Teachers generate session QR codes; students scan to mark attendance
- **AI Risk Profiling** — Automatically flags students at risk based on attendance patterns
- **Penalty management** — Track and apply penalties for low attendance
- **Real-time stats** — Attendance analytics and activity timelines

---

## 🛠 Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend  | Node.js, Express 5, MongoDB, Mongoose |
| Auth     | JWT (jsonwebtoken), bcryptjs       |
| Database | MongoDB Atlas                     |

---

## 📁 Project Structure

```
IntelliAttend/
├── backend/                  # Express REST API
│   ├── config/               # Database connection
│   ├── controllers/          # Route handlers
│   ├── middleware/           # Auth middleware
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API route definitions
│   ├── services/             # Business logic (reserved)
│   ├── utils/                # Utility helpers (reserved)
│   ├── server.js             # App entry point
│   ├── .env.example          # Environment variables template
│   └── package.json
│
└── frontend/                 # React SPA
    ├── src/
    │   ├── api/              # Axios instance & interceptors
    │   ├── components/       # Reusable UI components
    │   ├── context/          # Auth context
    │   ├── layouts/          # Page layout wrappers
    │   ├── pages/            # Route-level page components
    │   ├── routes/           # React Router config
    │   └── utils/            # Helpers & mock data
    ├── index.html
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/IntelliAttend.git
cd IntelliAttend
```

### 2. Set up the Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET in .env
npm run dev
```

The API will start on `http://localhost:5000`.

### 3. Set up the Frontend

```bash
cd ../frontend
npm install
npm run dev
```

The app will start on `http://localhost:5173`.

---

## 🔑 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values:

| Variable    | Description                        |
|-------------|------------------------------------|
| `PORT`      | Port for the Express server        |
| `MONGO_URI` | MongoDB Atlas connection string    |
| `JWT_SECRET`| Secret key used to sign JWT tokens |

> ⚠️ **Never commit your `.env` file.** It is listed in `.gitignore`.

---

## 📡 API Overview

| Method | Endpoint                    | Description                    |
|--------|-----------------------------|--------------------------------|
| POST   | `/api/auth/login`           | Login and receive JWT          |
| GET    | `/api/students`             | List all students              |
| GET    | `/api/teachers`             | List all teachers              |
| GET    | `/api/departments`          | List departments               |
| GET    | `/api/sections`             | List sections                  |
| GET    | `/api/subjects`             | List subjects                  |
| POST   | `/api/attendance-sessions`  | Create attendance session      |
| POST   | `/api/attendance-records`   | Mark attendance                |
| GET    | `/api/penalties`            | List penalties                 |
| GET    | `/api/ai-risk-profile`      | Get AI risk profiles           |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is for educational purposes.

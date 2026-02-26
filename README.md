# UniLearn Hub+ 🎓
### Smart Notes, Past Papers & Verified Q&A Platform

A full-stack academic resource platform built with **Vite + React**, **Node.js**, **Express**, **MongoDB**, and **Tailwind CSS**.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

---

## 📁 Project Structure
```
unilearn/
├── backend/          # Express API server
│   ├── src/
│   │   ├── models/   # Mongoose schemas
│   │   ├── routes/   # API routes
│   │   └── middleware/
│   ├── uploads/      # Uploaded files (auto-created)
│   ├── seed.js       # Database seeder
│   └── .env.example
└── frontend/         # Vite + React app
    └── src/
        ├── pages/    # All page components
        ├── context/  # Auth + Cart context
        └── components/
```

---

## ⚙️ Setup & Installation

### 1. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start MongoDB (if local)
mongod

# Seed the database with sample data
node seed.js

# Run development server
npm run dev
```
Backend runs on **http://localhost:5000**

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```
Frontend runs on **http://localhost:5173**

---

## 🔑 Demo Credentials

| Role    | Email                  | Password  |
|---------|------------------------|-----------|
| Admin   | admin@unilearn.com     | admin123  |
| Student | alice@student.com      | pass1234  |
| Student | bob@student.com        | pass1234  |

---

## 🌟 Features

### For Students
- 📚 **Browse & Download** lecture notes, past papers, slides
- 🔍 **Smart Search** across all resources and Q&A
- 💬 **Ask & Answer** module questions with upvoting
- 🏆 **Earn Points & Badges** for contributions
- 🛒 **Purchase Premium** resources with simulated payment
- 📊 **Exam Pattern Analysis** for past papers

### For Admins
- ✅ **Approve/Reject** uploaded resources
- 🛡️ **Verify** resources for academic integrity
- 👥 **Manage Users** and roles
- 🚩 **Moderate** reported Q&A
- 📈 **Analytics Dashboard** with charts
- 💰 **Toggle Premium** status on resources

### Platform Features
- 🔒 **Trust Score System** (downloads + ratings + verification)
- 🏷️ **Smart Tag Suggestions** using keyword rules
- 📋 **Version Control** for resource updates
- 🔔 **Duplicate Question Detection** before posting
- 💳 **Simulated Payment** with transaction IDs

---

## 🛠️ API Endpoints

### Auth
- `POST /api/auth/register` – Register
- `POST /api/auth/login` – Login
- `GET /api/auth/me` – Get profile
- `PUT /api/auth/me` – Update profile

### Resources
- `GET /api/resources` – List (filter by type, faculty, year, etc.)
- `GET /api/resources/:id` – Get one
- `POST /api/resources` – Upload (auth)
- `POST /api/resources/:id/download` – Download
- `POST /api/resources/:id/rate` – Rate
- `POST /api/resources/:id/report` – Report
- `POST /api/resources/:id/version` – New version
- `POST /api/resources/suggest-tags` – Get tag suggestions

### Q&A
- `GET /api/questions` – List
- `GET /api/questions/:id` – Get one
- `POST /api/questions` – Ask (with duplicate check)
- `POST /api/questions/force` – Force post
- `POST /api/questions/:id/answers` – Answer
- `PUT /api/questions/:id/answers/:aId/best` – Mark best
- `POST /api/questions/:id/upvote` – Upvote question

### Search
- `GET /api/search?q=...&type=resource|question` – Global search

### Cart & Payment
- `POST /api/cart/checkout` – Simulated checkout
- `GET /api/cart/history` – Purchase history

### Admin
- `GET /api/admin/users` – All users
- `PUT /api/admin/resources/:id/status` – Approve/reject
- `PUT /api/admin/resources/:id/verify` – Verify
- `GET /api/admin/resources/pending` – Pending review

### Analytics
- `GET /api/analytics/summary` – Public stats
- `GET /api/analytics/admin` – Admin dashboard
- `GET /api/analytics/exam-pattern/:id` – Exam analysis

---

## 🎨 Tech Stack

| Layer       | Tech                          |
|-------------|-------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS  |
| Routing     | React Router v6               |
| HTTP        | Axios                         |
| Charts      | Recharts                      |
| Animations  | Framer Motion, CSS            |
| Toasts      | react-hot-toast               |
| Backend     | Node.js, Express              |
| Database    | MongoDB, Mongoose             |
| Auth        | JWT (jsonwebtoken, bcryptjs)  |
| File Upload | Multer                        |
| Unique IDs  | uuid                          |

---

## 📌 Points System

| Action          | Points |
|-----------------|--------|
| Upload resource | +10    |
| Post question   | +5     |
| Answer question | +15    |
| Get best answer | +25    |

Levels unlock every 100 points.

---

## 🔧 Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/unilearn
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

# Interview Slot Management System

A full-stack web application that allows recruiters to create and manage interview slots while candidates can view available slots, book interviews, and manage their appointments.

## Live Application

- **Frontend:** https://interview-slotmanagement-two.vercel.app/
- **Backend API:** https://interview-slotmanagement.onrender.com
- **GitHub Repository:** https://github.com/shuki3/interview-slotmanagement

## Project Overview

The Interview Slot Management System provides a centralized platform for managing interview appointments.

The application supports two user roles:

- **Candidate:** Register, log in, view available interview slots, book interviews, view booking details, and cancel bookings.
- **Recruiter:** Register, log in, create interview slots, manage available slots, and view candidate booking details.

A candidate can have only one active interview booking at a time. This restriction is enforced by the backend and database.

## Features

### Authentication and Authorization
- Candidate and recruiter registration.
- Secure login using JWT authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected backend API routes.

### Candidate Features
- View available interview slots.
- Book an available interview slot.
- View personal booking details and status.
- Cancel an active booking.
- Cannot maintain multiple active bookings simultaneously.

### Recruiter Features
- Create interview slots with dates and time ranges.
- View personally created slots.
- Cancel available interview slots.
- View candidate booking information.
- View booking details, including candidate name and email.

### Booking Management
- Prevents multiple active bookings by the same candidate.
- Prevents multiple candidates from booking the same slot.
- Makes a cancelled booking's slot available again.
- Stores booking and slot information in MongoDB.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| HTTP Client | Axios |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git and GitHub |

## User Roles and Permissions

| Feature | Candidate | Recruiter |
|---|:---:|:---:|
| Register and login | Yes | Yes |
| View available slots | Yes | No |
| Book interview | Yes | No |
| View own bookings | Yes | No |
| Cancel own booking | Yes | No |
| Create interview slots | No | Yes |
| View own slots | No | Yes |
| Cancel available slots | No | Yes |
| View candidate bookings | No | Yes |

## Database Models

### User
Stores registered user information.

- name
- email
- password (hashed)
- role (CANDIDATE or RECRUITER)
- timestamps

### InterviewSlot
Stores interview slot information.

- date
- startTime
- endTime
- status (AVAILABLE, BOOKED, CANCELLED)
- createdBy (recruiter reference)
- timestamps

### Booking
Stores candidate booking information.

- candidate (user reference)
- interviewSlot (slot reference)
- status (ACTIVE, CANCELLED, COMPLETED)
- timestamps

## API Endpoints

All API endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Log in a user |
| GET | `/auth/me` | Get authenticated user information |

### Interview Slots

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/slots` | Recruiter | Create an interview slot |
| GET | `/slots/available` | Candidate | View available slots |
| GET | `/slots/my-slots` | Recruiter | View recruiter's slots |
| PATCH | `/slots/:slotId/cancel` | Recruiter | Cancel an available slot |

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Candidate | Book an interview |
| GET | `/bookings/my-bookings` | Candidate | View personal bookings |
| GET | `/bookings/recruiter` | Recruiter | View candidate bookings |
| PATCH | `/bookings/:bookingId/cancel` | Candidate | Cancel an active booking |

Protected endpoints require a JWT access token in the Authorization header:

`Authorization: Bearer <token>`

## Important Business Rule

**One Active Booking Per Candidate**

A candidate cannot have more than one active interview booking at any given time.

This is enforced through:
- Backend validation before booking.
- MongoDB transaction-based booking operations.
- A partial unique database index on active bookings for each candidate.

When a candidate cancels an active booking, the corresponding interview slot becomes available again.

## Project Structure

```text
interview-slot-management/
│
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   └── slotController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── InterviewSlot.js
│   │   └── Booking.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── slotRoutes.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── CandidateDashboard.jsx
│   │   │   ├── RecruiterDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   │
│   ├── .env.example
│   ├── package.json
│   └── index.html
│
└── README.md
```

## Local Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/shuki3/interview-slotmanagement.git
cd interview-slotmanagement
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Replace the placeholder values with your own MongoDB connection string and JWT secret.

Start the backend:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

## Deployment

The application is deployed using:

- **Vercel:** React frontend hosting.
- **Render:** Node.js and Express backend hosting.
- **MongoDB Atlas:** Cloud database.

The frontend connects to the deployed backend through the `VITE_API_URL` environment variable.

The backend uses environment variables for database credentials and JWT configuration.

## Security

- Passwords are hashed before storage.
- JWT authentication protects private API routes.
- Role-based middleware restricts unauthorized operations.
- Environment variables are used for sensitive configuration.
- Actual `.env` files are excluded from Git.

## Testing

The following application workflows have been tested:

- Candidate registration and login.
- Recruiter registration and login.
- Role-based dashboard access.
- Interview slot creation.
- Viewing available interview slots.
- Candidate interview booking.
- Recruiter viewing candidate bookings.
- Candidate booking cancellation.
- Releasing cancelled interview slots.
- Enforcement of the one-active-booking restriction.

## Author

Developed as a Full Stack Development Assignment.

**Project:** Interview Slot Management System

**GitHub:** https://github.com/shuki3/interview-slotmanagement

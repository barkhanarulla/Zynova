# Zynova — E-Learning Platform

A full-stack e-learning platform built with the MERN stack as part of the MCA final project (IGNOU MCSP-232). Students can browse and enroll in courses, instructors can create and manage content, and admins can oversee the platform.

---

## Tech Stack

**Backend:** Node.js, Express.js, MongoDB, Mongoose  
**Frontend:** React 18, Tailwind CSS, Redux Toolkit, React Router v6  
**Services:** MongoDB Atlas, Cloudinary (media), Razorpay (payments), Gmail SMTP (email)  
**DevOps:** Docker, Docker Compose, Kubernetes, GitHub Actions (CI/CD), Nginx  

---

## Features

### Students
- Browse and search courses by category
- Enroll via Razorpay payment gateway
- Watch video lessons and track progress
- Rate and review courses

### Instructors
- Create and publish courses with sections and video lessons
- Manage course content and view enrollment stats

### Admin
- Approve or reject courses
- Manage users and categories
- View platform analytics

---

## Project Structure

```
Zynova/
├── Backend/
│   ├── config/          # DB, Cloudinary, Razorpay, logger setup
│   ├── controllers/     # Business logic (auth, course, payment, etc.)
│   ├── middleware/      # Auth, role, error, security middleware
│   ├── models/          # Mongoose schemas (User, Course, Section, etc.)
│   ├── routes/          # API route definitions
│   ├── utils/           # Mail sender, file uploader
│   └── server.js        # Entry point
│
├── Frontend/
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Page-level components
│       ├── services/    # Axios API service layer
│       ├── store/       # Redux slices (course, UI)
│       ├── context/     # AuthContext for authentication state
│       └── hooks/       # Custom React hooks
│
├── docker-compose.yml
├── Dockerfile-backend
├── Dockerfile-frontend
├── nginx.conf
└── kubernetes/
```

---

## Getting Started (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Razorpay account (test mode)
- Gmail account with App Password enabled

### 1. Clone the repository
```bash
git clone https://github.com/barkhanarulla18/Zynova.git
cd Zynova
```

### 2. Configure environment variables

Copy the example file and fill in your credentials:
```bash
cp .env.example Backend/.env
```

Required variables in `Backend/.env`:
```
PORT=5000
NODE_ENV=development
MONGODB_URL=your_mongodb_atlas_url
JWT_SECRET=your_random_secret_min_32_chars
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_SECRET=your_secret
MAIL_HOST=smtp.gmail.com
MAIL_USER=your_gmail
MAIL_PASS=your_app_password
```

For the frontend, create `Frontend/.env`:
```
REACT_APP_API_URL=http://localhost:5000
```

### 3. Run the backend
```bash
cd Backend
npm install
npm run dev
```

### 4. Run the frontend
```bash
cd Frontend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## Running with Docker

```bash
docker-compose up -d
```

Make sure your `.env` file is configured before running.

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/course/getAllCourses` | List all published courses |
| POST | `/api/course/createCourse` | Create a course (Instructor) |
| POST | `/api/payments/capturePayment` | Initiate Razorpay order |
| POST | `/api/payments/verifyPayment` | Verify payment and enroll |
| POST | `/api/progress/updateProgress` | Mark a lesson complete |
| GET | `/api/progress/:courseId` | Get progress percentage |

Full API details available in `Backend/routes/`.

---

## Database Models

- **User** — authentication, role (Student / Instructor / Admin)
- **Profile** — extended profile info, profile picture
- **Course** — course metadata, instructor, sections, status
- **Section** — chapters within a course
- **SubSection** — individual video lessons
- **CourseProgress** — completed lessons per student per course
- **RatingAndReview** — student reviews on courses
- **Category** — course categories

---

## Environment Variables

Never commit your `.env` file. Use `.env.example` as a template. All secret keys (MongoDB, Cloudinary, Razorpay, Gmail) must be kept private and rotated if exposed.

---

## Author

**Barkha Narulla**  
MCA Final Project — IGNOU MCSP-232

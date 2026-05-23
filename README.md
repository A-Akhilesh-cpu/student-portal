# 🎓 Student Project Submission & Evaluation Portal

A full-stack MERN web application where **faculty** can create projects with deadlines and **students** can submit their work for evaluation. Faculty members can then grade submissions and provide feedback. Includes **advanced features** like real-time updates, plagiarism detection, file preview, analytics, and an admin panel.

---

## 🛠️ Tech Stack

| Layer           | Technology                                    |
|-----------------|-----------------------------------------------|
| Frontend        | React 18, React Router v6, Axios              |
| Backend         | Node.js, Express.js                           |
| Database        | MongoDB with Mongoose                         |
| Auth            | JWT (JSON Web Tokens), bcryptjs               |
| File Upload     | Multer                                        |
| Form Validation | Formik + Yup (Frontend), express-validator (Backend) |
| Real-time       | Socket.IO (WebSockets)                        |
| Email           | Nodemailer + node-cron                        |
| PDF Viewer      | react-pdf                                     |
| Icons           | react-icons                                   |
| Notifications   | react-toastify                                |
| State Mgmt      | Context API (React)                           |

---

## 📁 Project Structure

```
student-portal/
├── backend/
│   ├── config/              # Database connection
│   │   └── db.js
│   ├── controllers/         # Route handlers (MVC)
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── submissionController.js
│   │   ├── evaluationController.js
│   │   ├── adminController.js        # [NEW] Admin panel
│   │   ├── analyticsController.js    # [NEW] Analytics
│   │   └── plagiarismController.js   # [NEW] Plagiarism detection
│   ├── middleware/           # Auth, upload & validation middleware
│   │   ├── authMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   └── validationMiddleware.js
│   ├── models/              # Mongoose schemas
│   │   ├── User.js           # Updated: admin role added
│   │   ├── Project.js
│   │   ├── Submission.js     # Updated: version control
│   │   └── Evaluation.js
│   ├── routes/              # API route definitions
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── submissionRoutes.js  # Updated: version history
│   │   ├── evaluationRoutes.js
│   │   ├── adminRoutes.js       # [NEW]
│   │   ├── analyticsRoutes.js   # [NEW]
│   │   └── plagiarismRoutes.js  # [NEW]
│   ├── utils/               # [NEW] Utility modules
│   │   ├── emailService.js      # Email notifications
│   │   ├── cronJobs.js          # Scheduled deadline reminders
│   │   └── seedAdmin.js         # Admin user seed script
│   ├── uploads/             # Uploaded submission files
│   ├── server.js            # Express + Socket.IO entry point
│   ├── .env                 # Environment variables
│   └── .env.example         # Env template
├── frontend/
│   ├── public/              # Static HTML, favicon, manifest
│   └── src/
│       ├── api/             # Axios instance & config
│       │   └── axios.js
│       ├── components/      # Reusable UI components
│       │   ├── ErrorBoundary.jsx
│       │   ├── FilePreview.jsx      # [NEW] PDF/Image viewer
│       │   ├── Loading.jsx
│       │   ├── Navbar.jsx           # Updated: admin + analytics links
│       │   └── ProtectedRoute.jsx
│       ├── context/         # State management (Context API)
│       │   ├── AuthContext.jsx      # Updated: admin routing
│       │   └── SocketContext.jsx    # [NEW] WebSocket context
│       ├── pages/           # Page components
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── StudentDashboard.jsx  # Updated: version control, preview, websocket
│       │   ├── FacultyDashboard.jsx  # Updated: plagiarism, preview, websocket
│       │   ├── EvaluationPage.jsx
│       │   ├── AdminDashboard.jsx    # [NEW] Admin panel
│       │   ├── AnalyticsDashboard.jsx # [NEW] Analytics
│       │   └── NotFound.jsx
│       ├── routes/          # Client-side route configuration
│       │   └── AppRoutes.jsx     # Updated: new routes
│       ├── services/        # API service functions
│       │   ├── authService.js
│       │   ├── projectService.js
│       │   ├── submissionService.js  # Updated: version history
│       │   ├── evaluationService.js
│       │   ├── adminService.js       # [NEW]
│       │   ├── analyticsService.js   # [NEW]
│       │   └── plagiarismService.js  # [NEW]
│       ├── App.jsx          # Root component (+ SocketProvider)
│       ├── index.js         # Entry point
│       └── index.css        # Global styles
└── package.json             # Root scripts (concurrently)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16 or higher
- **MongoDB** (local or Atlas)
- **npm** (comes with Node.js)

### 1. Install Dependencies

```bash
# From the root student-portal/ directory:
npm install          # installs concurrently
npm run install:all  # installs backend + frontend dependencies
```

### 2. Configure Environment

```bash
# Copy the example env file:
cp backend/.env.example backend/.env

# Edit backend/.env with your values:
PORT=5000
MONGO_URI=mongodb://localhost:27017/student_portal
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM="Student Portal" <noreply@studentportal.com>
```

### 3. Seed Admin User (Optional)

```bash
cd backend
node utils/seedAdmin.js
# Creates: admin@portal.com / admin123
```

### 4. Run the Application

```bash
# Start both backend & frontend together:
npm run dev

# Or run them separately:
npm run dev:backend    # Backend on http://localhost:5000
npm run start:frontend # Frontend on http://localhost:3000
```

---

## ✨ Advanced Features

### 1. 📧 Email Notifications for Deadlines
- Automated cron job runs daily at 8 AM
- Sends reminder emails to students who haven't submitted within 24 hours of deadline
- Evaluation notification emails sent to students when graded
- Uses Nodemailer with configurable SMTP

### 2. 🔍 Plagiarism Detection Integration
- Faculty can run plagiarism checks per project
- Computes pairwise text similarity between all submissions
- Visual similarity matrix with color-coded risk levels
- Uses Dice coefficient algorithm via `string-similarity`

### 3. 📂 Version Control for Submissions
- Students can re-submit (update) their work any time
- Full version history preserved (previous files accessible)
- Version number displayed on submissions
- Previous versions viewable and downloadable

### 4. ⚡ Real-time Updates (WebSockets)
- Socket.IO integration for instant notifications
- Faculty receives toast when new submission arrives
- Students notified when new projects are posted or submissions are graded
- No page refresh needed

### 5. 👑 Admin Panel for Managing Users/Projects
- New `admin` role with full control
- View, delete, and change user roles
- Manage all projects (view, delete)
- System-wide statistics dashboard
- Seed script for initial admin setup

### 6. 📄 File Preview System (PDF Viewer)
- In-browser PDF viewer with page navigation
- Image preview for JPG, PNG, etc.
- Download fallback for unsupported types
- Modal-based overlay with controls

### 7. 📊 Analytics Dashboard for Performance Tracking
- Summary cards (projects, submissions, avg grade, completion rate)
- Per-project performance bars (avg grade, on-time vs late)
- Grade distribution visualization (stacked bar chart)
- Submission timeline (last 30 days)
- Recent activity feed

---

## 📡 API Endpoints

### Auth
| Method | Endpoint             | Access  | Description         |
|--------|----------------------|---------|---------------------|
| POST   | `/api/auth/register` | Public  | Register new user   |
| POST   | `/api/auth/login`    | Public  | Login & get token   |
| GET    | `/api/auth/profile`  | Private | Get user profile    |

### Projects
| Method | Endpoint            | Access  | Description           |
|--------|---------------------|---------|-----------------------|
| GET    | `/api/projects`     | Private | List all projects     |
| GET    | `/api/projects/:id` | Private | Get single project    |
| POST   | `/api/projects`     | Faculty | Create project        |
| PUT    | `/api/projects/:id` | Faculty | Update own project    |
| DELETE | `/api/projects/:id` | Faculty | Delete own project    |

### Submissions
| Method | Endpoint                          | Access  | Description                  |
|--------|-----------------------------------|---------|------------------------------|
| POST   | `/api/submissions`                | Student | Submit/Re-submit (file upload) |
| GET    | `/api/submissions/my`             | Student | Get own submissions          |
| GET    | `/api/submissions`                | Faculty | Get all submissions          |
| GET    | `/api/submissions/:id`            | Private | Get single submission        |
| GET    | `/api/submissions/:id/versions`   | Private | Get version history          |
| GET    | `/api/submissions/project/:id`    | Faculty | Submissions by project       |

### Evaluations
| Method | Endpoint                              | Access  | Description                |
|--------|---------------------------------------|---------|----------------------------|
| POST   | `/api/evaluations`                    | Faculty | Grade a submission         |
| GET    | `/api/evaluations`                    | Faculty | List all evaluations       |
| PUT    | `/api/evaluations/:id`                | Faculty | Update own evaluation      |
| GET    | `/api/evaluations/submission/:subId`  | Private | Get eval by submission ID  |

### Plagiarism
| Method | Endpoint                       | Access  | Description                |
|--------|--------------------------------|---------|----------------------------|
| GET    | `/api/plagiarism/:projectId`   | Faculty | Check plagiarism for project |

### Admin
| Method | Endpoint                      | Access  | Description                |
|--------|-------------------------------|---------|----------------------------|
| GET    | `/api/admin/stats`            | Admin   | System statistics          |
| GET    | `/api/admin/users`            | Admin   | List all users             |
| DELETE | `/api/admin/users/:id`        | Admin   | Delete a user              |
| PUT    | `/api/admin/users/:id/role`   | Admin   | Change user role           |
| GET    | `/api/admin/projects`         | Admin   | List all projects          |
| DELETE | `/api/admin/projects/:id`     | Admin   | Delete any project         |

### Analytics
| Method | Endpoint           | Access  | Description                |
|--------|--------------------|---------|----------------------------|
| GET    | `/api/analytics`   | Faculty | Performance analytics data |

---

## 🔐 Authentication Flow

1. **Register** — User signs up (password hashed with bcryptjs, saved in MongoDB)
2. **Login** — User logs in, receives JWT token
3. **Token Storage** — Token stored in localStorage
4. **Protected Routes** — Token sent in Authorization header for API calls
5. **CRUD Operations** — Create, Read, Update, Delete via authenticated endpoints
6. **Logout** — Token removed from localStorage

---

## 👥 User Roles

- **Student** — View projects, upload/re-submit work, view grades & feedback, version history
- **Faculty** — Create/manage projects, view submissions, grade, plagiarism check, analytics
- **Admin** — Manage all users & projects, change roles, system-wide oversight

---

## 📦 NPM Packages

### Frontend
| Package          | Purpose                    |
|------------------|----------------------------|
| react            | UI framework               |
| react-dom        | DOM rendering              |
| react-router-dom | Client-side routing        |
| axios            | HTTP client for API calls  |
| react-toastify   | Toast notifications        |
| react-icons      | Icon library               |
| formik           | Form state management      |
| yup              | Schema-based validation    |
| socket.io-client | WebSocket client           |
| react-pdf        | PDF viewer component       |

### Backend
| Package            | Purpose                    |
|--------------------|----------------------------|
| express            | Web framework              |
| mongoose           | MongoDB ODM                |
| jsonwebtoken       | JWT authentication         |
| bcryptjs           | Password hashing           |
| cors               | Cross-origin requests      |
| dotenv             | Environment variables      |
| multer             | File upload handling       |
| express-validator  | Request validation         |
| socket.io          | WebSocket server           |
| nodemailer         | Email sending              |
| node-cron          | Scheduled tasks            |
| string-similarity  | Plagiarism detection       |
| nodemon (dev)      | Auto-restart on changes    |

---

## 📝 License

This project is for educational purposes.

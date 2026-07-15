# VortexTask - Full Stack Task Management Application

VortexTask is a production-ready task management web app built for internship submission. It includes JWT authentication, MongoDB persistence, protected task CRUD, dashboard analytics, search/filter/sort controls, pagination, profile management, dark mode, responsive layouts, toast notifications, Socket.IO updates, and fallback polling.

## Features

- Secure registration, login, logout, token verification, protected routes, password hashing with bcrypt, and centralized error handling.
- Dashboard with total, completed, pending, in-progress, high-priority counts, completion progress, recent tasks, and quick actions.
- Task CRUD with title, description, category, priority, status, due date, created date, and updated date.
- Search by title/category, filter by priority/status, sort by due date/newest/oldest/alphabetical, and paginate task lists.
- Real-time task refresh through Socket.IO personal rooms, plus polling fallback when the socket is disconnected.
- Profile page with avatar theme, name update, email display, and current-password-verified password change.
- Premium responsive UI with Tailwind CSS, glass panels, soft shadows, skeleton loading, empty states, hover states, sticky navigation, sidebar, and dark/light mode.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS v4, React Router, Axios, Lucide React, React Toastify, Socket.IO Client, Context API.
- Backend: Node.js, Express.js, Mongoose, JWT, bcryptjs, CORS, Socket.IO.
- Database: MongoDB. Local development also supports an in-memory MongoDB fallback when local MongoDB is unavailable.

## Folder Structure

```text
task-management-application/
├── backend/
│   ├── config/db.js
│   ├── controllers/authController.js
│   ├── controllers/taskController.js
│   ├── controllers/userController.js
│   ├── middleware/authMiddleware.js
│   ├── middleware/errorMiddleware.js
│   ├── models/Task.js
│   ├── models/User.js
│   ├── routes/authRoutes.js
│   ├── routes/taskRoutes.js
│   ├── routes/userRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── package.json
└── README.md
```

## Installation

1. Install dependencies:

```bash
npm run install:all
```

2. Create `backend/.env` from `backend/.env.example`.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskmanager
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

3. Optional for deployed frontend builds: create `frontend/.env` from `frontend/.env.example`.

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

4. Start both apps:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies API/socket traffic to the backend at `http://localhost:5000`.

## API Endpoints

All private routes require `Authorization: Bearer <JWT_TOKEN>`.

### Authentication

- `POST /api/auth/register` - Register a user.
- `POST /api/auth/login` - Login and receive a JWT.
- `GET /api/auth/verify` - Validate a token and return the current user.

### Tasks

- `GET /api/tasks` - List tasks with `search`, `category`, `priority`, `status`, `sort`, `page`, and `limit`.
- `GET /api/tasks/stats` - Get dashboard statistics and recent tasks.
- `GET /api/tasks/:id` - Get one task.
- `POST /api/tasks` - Create a task.
- `PUT /api/tasks/:id` - Update a task.
- `DELETE /api/tasks/:id` - Delete a task.

### User Profile

- `GET /api/users/profile` - Get profile details.
- `PUT /api/users/profile` - Update name/avatar or change password. Password changes require `currentPassword` and `password`.

## Task Payload

```json
{
  "title": "Submit weekly report",
  "description": "Finalize updates and send to mentor",
  "category": "Internship",
  "priority": "High",
  "status": "In Progress",
  "dueDate": "2026-07-20"
}
```

## Production Notes

- Use a strong `JWT_SECRET` and a hosted MongoDB URI in production.
- Set `FRONTEND_URL` to the deployed client origin. Multiple origins can be comma-separated.
- Set `VITE_API_URL` and `VITE_SOCKET_URL` when the frontend is hosted separately from the backend.
- Build the frontend with `npm run build --prefix frontend`.

## Future Enhancements

- Team workspaces and task assignment.
- Calendar view with drag-and-drop due dates.
- Subtasks and checklist progress.
- Charts for productivity trends.
- File attachments and comments.

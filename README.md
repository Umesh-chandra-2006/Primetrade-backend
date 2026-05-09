# Backend Developer Intern Project Assignment

## Overview
This project contains a scalable REST API with Authentication & Role-Based Access, and a basic modern React frontend UI to interact with these APIs.

### Technology Stack
- **Backend**: Node.js, Express.js, SQLite (via Sequelize ORM), JWT, bcryptjs, Swagger.
- **Frontend**: React.js (Vite), Vanilla CSS (glassmorphism design), Axios, React Router.

## Getting Started

### 1. Start the Backend
```bash
cd backend
npm install
npm start
```
The server will start on `http://localhost:3000`. The SQLite database (`database.sqlite`) will be automatically created and synced.

**API Documentation:**
Once the backend is running, you can access the interactive Swagger API documentation at:
[http://localhost:3000/api-docs](http://localhost:3000/api-docs)

### 2. Start the Frontend
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The application will be available at `http://localhost:5173`.

## Features
- **User Authentication**: Register and login with password hashing and JWT issuance.
- **Role-Based Access Control**: Users can have `user` or `admin` roles.
- **Task Management**: Full CRUD capabilities for Tasks (Title, Description, Status, Priority).
- **Admin Capabilities**: Admins can view all tasks across the system.
- **Input Validation**: `express-validator` used to sanitize inputs.

## Scalability Note
While this assignment uses SQLite for ease of setup/review, the backend is designed to be scalable:
1. **Database Scalability**: By using Sequelize ORM, the database can easily be swapped to PostgreSQL or MySQL by simply updating the dialect in `config/database.js` without rewriting queries.
2. **Horizontal Scaling & Microservices**: The Express app is stateless (JWTs are used instead of session cookies), which means it can be easily deployed across multiple instances behind a load balancer. The logic can also be split into microservices (e.g., an Auth Service and a Task Service).
3. **Caching**: Redis can be introduced at the controller level to cache frequently accessed data (like getting all tasks for an admin).
4. **Containerization**: The project is ready to be dockerized. A standard `Dockerfile` and `docker-compose.yml` can spin up the app along with any required services (like Redis or Postgres).

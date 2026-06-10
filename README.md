# Chatify

Chatify is a real-time chat application built using the MERN Stack (MongoDB, Express.js, React.js, and Node.js). The application enables users to communicate instantly through a modern and responsive user interface.

## Features

- User Authentication and Authorization
- Secure Login and Registration System
- Real-Time Messaging using Socket.IO
- Responsive and User-Friendly Interface
- MongoDB Database Integration
- JWT-Based Authentication
- Protected Routes
- Modern React Frontend
- RESTful API Backend

## Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)
- bcrypt.js

### Real-Time Communication
- Socket.IO

## Project Structure

```text
Chatify
│
├── backend
│   ├── Routes
│   ├── Models
│   ├── Middleware
│   └── Server.js
│
├── frontend
│   ├── public
│   ├── src
│   └── Components
│
└── README.md
```

## Installation and Setup

### Clone the Repository

```bash
git clone https://github.com/vanshjoshi05/Chatify.git
```

### Backend Setup

```bash
cd backend
npm install
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Environment Variables

Create a `.env` file inside the backend folder and add:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

## Future Improvements

- Group Chats
- Message Notifications
- File Sharing
- Online/Offline Status
- Chat Search Functionality
- Profile Management

## Author

**Vansh Joshi**

B.Tech Computer Science Engineering  
SRM University, Sonepat

GitHub: https://github.com/vanshjoshi05
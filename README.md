# 📚 MyBookShelf – Personal Digital Library & Reading Tracker

MyBookShelf is a full-stack web application that helps users manage their personal book collections and track their reading activities. Users can organize books, monitor reading progress, maintain reading sessions and manage daily reading goals through a simple and user-friendly interface.

The application is built using **React.js, Python, Django REST Framework and PostgreSQL**. It uses JWT authentication for secure access, Cloudinary for book-cover image storage and is deployed using Vercel and Render.

---

## 🌐 Live Application

| Service | Link |
|---|---|
| Frontend | https://mybookshelf-frontend.vercel.app |
| Backend API | https://mybookshelf-4pn2.onrender.com/api/v1 |
| API Documentation | https://mybookshelf-4pn2.onrender.com/api/docs/ |

---

## ✨ Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication.
- Access token and refresh token support.
- Protected application features.

### 2. Book Management
- Add new books to your personal library.
- View your book collection.
- Update book information.
- Delete books from your collection.
- Upload and manage book-cover images.

### 3. Book Categories
- Organize books into categories.
- Manage your collection more efficiently.
- Find books according to their categories.

### 4. Reading Tracker
- Track reading progress.
- Record reading sessions.
- Monitor reading activities.

### 5. Daily Reading Goals
- Set daily reading goals.
- Track reading progress against your goals.
- Monitor your reading consistency.

### 6. Dashboard
- View an overview of your personal library.
- Monitor your reading activities.
- Access important reading information from one place.

### 7. Responsive User Interface
- Clean and modern interface.
- Responsive layout for different screen sizes.
- Easy navigation between application sections.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Axios

### Backend
- Python
- Django
- Django REST Framework
- JWT Authentication

### Database
- PostgreSQL

### Image Storage
- Cloudinary

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting

---

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
          REACT.JS FRONTEND
                   |
                   | HTTP Requests
                   | Axios
                   v
        DJANGO REST FRAMEWORK
                   |
          -------------------
          |        |        |
          v        v        v
       JWT      BUSINESS   API
      AUTH      LOGIC     SERIALIZERS
          |        |        |
          -------------------
                   |
                   v
             POSTGRESQL
                   |
                   v
             DATABASE

          CLOUDINARY
               |
               v
        BOOK COVER IMAGES
```

### How the Application Works

1. The user interacts with the React frontend.
2. The frontend sends HTTP requests to the Django REST API using Axios.
3. Django REST Framework processes the incoming requests.
4. JWT authentication verifies access to protected endpoints.
5. Django communicates with PostgreSQL to retrieve or update information.
6. The backend returns responses in JSON format.
7. The frontend displays the returned information to the user.
8. Cloudinary stores and serves book-cover images.

---

## 📁 Project Structure

```text
mybookshelf/
│
├── backend/
│   ├── accounts/
│   ├── books/
│   ├── manage.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

*Note: This is a simplified project structure. Some files and folders may differ in your local version.*

---

## ⚙️ Installation and Setup

Follow these steps to run MyBookShelf locally.

### Prerequisites

Make sure you have installed:

- Python 3.10 or later
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd mybookshelf
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the backend directory.

Example configuration:

```env
SECRET_KEY=your_django_secret_key
DEBUG=True

DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Use the exact environment variable names expected by your Django settings. Do not commit real passwords, API keys or secret keys to GitHub.

### 4. Database Migration

Run the following commands:

```bash
python manage.py makemigrations
python manage.py migrate
```

Create an administrator account if required:

```bash
python manage.py createsuperuser
```

### 5. Start the Backend Server

```bash
python manage.py runserver
```

The backend will run at:

```text
http://127.0.0.1:8000/
```

---

## 💻 Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the required packages:

```bash
npm install
```

Create a `.env` file inside the frontend directory.

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Make sure the variable name matches the one used in your frontend API configuration.

Start the development server:

```bash
npm run dev
```

The frontend will run at the local URL shown by Vite, usually:

```text
http://localhost:5173/
```

---

## 🔐 Authentication

MyBookShelf uses JSON Web Token (JWT) authentication.

JWT provides token-based authentication for protected API endpoints.

The authentication process works as follows:

1. The user submits login credentials.
2. The backend verifies the credentials.
3. The backend returns authentication tokens.
4. The frontend uses the access token when accessing protected APIs.
5. When the access token expires, the refresh token can be used to obtain a new access token.

Configured token lifetimes in the project:

| Token | Validity |
|---|---|
| Access Token | 15 minutes |
| Refresh Token | 7 days |

---

## 🔌 API Documentation

MyBookShelf provides REST APIs through Django REST Framework.

The API documentation is available through Swagger:

**[Open MyBookShelf API Documentation](https://mybookshelf-4pn2.onrender.com/api/docs/)**

The API uses standard HTTP methods:

| HTTP Method | Operation |
|---|---|
| GET | Retrieve information |
| POST | Create new information |
| PUT | Update existing information |
| PATCH | Partially update information |
| DELETE | Remove information |

Base API URL:

```text
https://mybookshelf-4pn2.onrender.com/api/v1
```

---

## 🚀 Deployment

MyBookShelf is deployed using cloud hosting platforms.

### Frontend Deployment – Vercel

The React frontend is deployed on Vercel.

Production frontend:

https://mybookshelf-frontend.vercel.app

### Backend Deployment – Render

The Django REST Framework backend is deployed on Render.

Production backend:

https://mybookshelf-4pn2.onrender.com

### Database – PostgreSQL

PostgreSQL is used to store application data.

### Image Storage – Cloudinary

Cloudinary is integrated for storing and managing book-cover images.

---

## 🎯 Project Objectives

The main objectives of MyBookShelf are:

- To develop a personal digital library.
- To simplify book collection management.
- To organize books into categories.
- To track reading progress and reading sessions.
- To encourage consistent reading habits.
- To provide a centralized dashboard for reading activities.
- To understand full-stack web development and REST API integration.

---

## 🔮 Future Improvements

The following features can be added in future versions:

- AI-based book recommendations.
- Reading reminders and notifications.
- Advanced reading analytics.
- Reading history and statistics.
- Social reading features.
- Integration with external book information APIs.
- Exportable reading reports.

---

## 📚 Learning Outcomes

Through this project, I gained practical experience in:

- Building frontend applications using React.js.
- Developing REST APIs using Django REST Framework.
- Working with PostgreSQL databases.
- Implementing JWT authentication.
- Integrating frontend and backend applications.
- Handling image uploads using Cloudinary.
- Configuring CORS and environment variables.
- Deploying full-stack applications using Vercel and Render.
- Debugging and resolving real-world development issues.

---

## 👨‍💻 Developer

**Sudip Pradhan**

B.Tech – Computer Science and Business Systems (CSBS)  
Techno India University

---

## 📄 License

This project was developed for educational and academic purposes.

You may modify and extend the project for learning and development purposes.

---

**MyBookShelf – Organize Your Books. Track Your Reading. Build Your Reading Habit.**
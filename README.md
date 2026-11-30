# Campus Lost and Found Portal

## 1. Project Overview
Campus Lost and Found Portal is a full-stack web application developed to help students report, search, and recover lost belongings within their campus.

## 2. Objectives
- Allow students to report lost and found items.
- Search and filter reported items.
- Allow students to submit claims for found items.
- Provide student and administrator dashboards.
- Manage claims through approval and rejection.

## 3. Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript (ES6+)

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB Atlas
- Mongoose

**Other Tools**
- Git and GitHub
- Postman
- Render

## 4. Main Features
- Student registration and login.
- Secure password hashing and JWT authentication.
- Lost and found item reporting.
- Search and filtering.
- Claim submission.
- Admin claim approval and rejection.
- Student dashboard.
- Admin dashboard with statistics.
- Responsive interface.

## 5. Project Structure
```text
Campus-Lost_Found/
├── Backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── Frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── .gitignore
├── package.json
└── package-lock.json
```

## 6. Live Deployment

**Frontend:** https://campus-lost-and-found-00im.onrender.com

**Backend:** https://campus-lost-and-found-api-jirk.onrender.com

## 7. Installation and Execution

1. Clone the repository:
   `git clone https://github.com/saranya-1404/Campus-Lost-and-Found.git`

2. Install dependencies:
   `npm install`

3. Create `Backend/.env` and configure the required MongoDB connection string and JWT secret.

4. Start the backend:
   `node Backend/server.js`

5. Open `Frontend/index.html` using a local development server.

## 8. Conclusion
The Campus Lost and Found Portal provides a centralized platform for managing lost and found items within a campus. It demonstrates full-stack web development concepts, database integration, authentication, REST APIs, and cloud deployment.

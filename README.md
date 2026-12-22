# Renewly — Subscription Manager

Renewly is a MERN-stack web application that helps users organise recurring subscriptions, monitor upcoming renewals, track trial periods and understand their subscription spending in one place.

The application provides account-based subscription management and a Gmail scanning feature that identifies possible subscription-related emails and presents matches for the user to review before adding them.

## Live Demo

- **Frontend:** https://renewly-eta-ten.vercel.app/
- **Backend API:** https://renewly-api-g6in.onrender.com/
- **GitHub Repository:** https://github.com/Diya124584/Renewly

The frontend and backend are deployed separately. Gmail scanning requires Google OAuth authorisation and a valid Gemini API configuration.

## Features

- **User Authentication:** Register and log in using an email address and password.
- **Subscription Management:** Add, view, update and manage subscription records.
- **Renewal Tracking:** View upcoming renewal dates and calculate the next renewal based on the billing cycle.
- **Trial Tracking:** Identify trial subscriptions and manage trial-related actions.
- **Dashboard and Spending Overview:** View subscription information and estimated spending across billing cycles.
- **Renewal Reminders:** Highlight subscriptions approaching their renewal dates.
- **Gmail Scanning:** Scan relevant Gmail messages for possible subscription and free-trial information.
- **Review Before Adding:** Review detected email candidates before adding them to the subscription list.
- **Calendar Reminder Download:** Download a calendar reminder for a subscription renewal.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | bcrypt, JSON Web Tokens (JWT) |
| Gmail Integration | Google Identity Services, Gmail API |
| Email Analysis | Gemini API |
| Testing | Node.js built-in test runner, Supertest, MongoDB Memory Server |
| Deployment | Vercel (frontend), Render (backend) |

## Architecture

Renewly follows a client-server architecture using the MERN stack.

```text
                    User
                     |
                     v
           React Application (Vite)
                  client/
                     |
             HTTP Requests (JSON)
          JWT Bearer Authentication
                     |
                     v
           Express REST API (Node.js)
                  server/
                     |
             +-------+--------+
             |                |
             v                v
        MongoDB Atlas    Gmail Integration
         (Mongoose)       Gmail API + Gemini
             |
             v
     User and Subscription Records
```

### Main Project Structure

```text
Renewly/
├── client/
│   ├── public/
│   │   └── privacy.html
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── api.js
│   │   ├── gmail.js
│   │   ├── calendar.js
│   │   ├── format.js
│   │   └── style.css
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── index.js
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── models.js
│   │   ├── dates.js
│   │   ├── gmail.js
│   │   ├── ai.js
│   │   └── parser.js
│   ├── test/
│   │   ├── core.test.js
│   │   └── subscription.test.js
│   └── package.json
│
├── README.md
└── .gitignore
```

The structure highlights the principal project files and omits some configuration and component files.

### How the Application Works

1. A user registers or logs in through the React frontend.
2. The frontend sends requests to the Express API. Protected requests include the user's JWT in the `Authorization` header.
3. Express authentication middleware verifies the token before allowing access to protected subscription routes.
4. Mongoose stores user and subscription records in MongoDB. Subscription records are associated with their owner.
5. The frontend displays subscription details, renewal information, reminders and spending estimates using data returned by the API.
6. When Gmail scanning is used, the user authorises read-only Gmail access. The application analyses relevant messages and returns possible subscription candidates for review.

## Screenshots

### Application

#### Dashboard
![Renewly Dashboard](screenshots/dashboard.png)

#### Subscription Management
![Renewly Subscriptions](screenshots/subscriptions.png)

#### Add Subscription
![Add Subscription](screenshots/add-subscription.png)

#### Gmail Scanning
![Gmail Scan](screenshots/gmail-scan.png)

#### Backend Tests
![Backend Tests](screenshots/tests.png)

## Installation and Setup

### Prerequisites

- Node.js and npm
- A MongoDB database (MongoDB Atlas can be used)
- Google OAuth credentials for Gmail scanning
- A Gemini API key for email analysis

### 1. Clone the Repository

```bash
git clone https://github.com/Diya124584/Renewly.git
cd Renewly
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

Use the environment variable names expected by the backend configuration. Keep real credentials in environment variables and never commit the `.env` file.

Start the backend:

```bash
npm run dev
```

The API should start on the configured port, which is `5000` in this example.

### 3. Install Frontend Dependencies

Open a second terminal:

```bash
cd client
npm install
```

Create a `.env` file inside `client/`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

`VITE_GOOGLE_CLIENT_ID` is required for the Gmail authorisation flow. The main subscription-management features can be explored without using Gmail scanning.

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

## Testing

Backend tests are located in `server/test/`.

Run them from the `server/` directory:

```bash
npm test
```

The test suite includes existing core tests and API tests covering key scenarios such as:

- User registration and login
- Rejection of an incorrect password
- Creating a subscription
- Rejecting a subscription with a price of zero
- Attempts by a different user to update or delete another user's subscription

The additional API tests use Supertest and MongoDB Memory Server to test requests against the exported Express application with an isolated test database.

Code0 reported 11 passing tests after adding the API test file.

## AI-Assisted Development — Code0

The Frigga assessment required the use of the Code0 VS Code extension. Code0 was used during three development activities: understanding the existing codebase, creating backend API tests and reviewing frontend code quality.

### Development Activity 1 — MERN Architecture and Security Analysis

**Task:** Analyse the existing Renewly frontend and backend, explain the folder structure, React-to-Express communication, MongoDB subscription storage, authentication, subscription workflows, Gmail integration, spending analytics and renewal reminders.

**How Code0 Helped:** Code0 inspected the source code and explained the application's architecture and request/data flows. It also identified potential architectural, security, validation and maintainability concerns.

**Developer Review:** The explanations were used to understand and navigate the corresponding source files. Potential issues were treated as items for review rather than automatically accepted as confirmed defects.

**Outcome:** An architecture overview and a list of areas for further review. No files were changed during this activity.

### Development Activity 2 — Backend API Test Creation

**Task:** Add automated tests under `server/test/` using Supertest, MongoDB Memory Server and Node's built-in test runner. The requested coverage included registration, login, incorrect passwords, subscription creation, zero-price rejection and cross-user update/delete access.

**How Code0 Helped:** Code0 inspected the application, models, authentication code and existing tests. It created `server/test/subscription.test.js` and added Supertest and MongoDB Memory Server as development dependencies.

**Developer Review:** The generated test file and route behaviour were reviewed as part of the development process. The tests cover important authentication and subscription API scenarios.

**Outcome:** A new backend API test file and test dependencies were added. Code0 reported 11 passing tests.

### Development Activity 3 — React Frontend Code Review

**Task:** Review `client/src/App.jsx` and its components for bugs, missing validation, accessibility problems and error-handling gaps, including filenames and line references. Code0 was instructed not to modify files.

**How Code0 Helped:** Code0 produced a review of potential date-handling issues, form validation gaps, accessibility improvements, API and Gmail error handling, loading-state behaviour and currency presentation.

**Developer Review:** The findings were used as a review checklist. Each finding was treated as a potential improvement and considered against the current source code.

**Outcome:** A frontend review report was produced. No source files were modified during this activity.

### Summary of Code0 Usage

| Activity | Code0 Contribution | Result |
|---|---|---|
| Architecture Analysis | Inspected and explained the MERN application | Better understanding of project structure and data flow |
| Backend Testing | Created API tests and added testing dependencies | Automated backend test coverage |
| Frontend Review | Identified potential bugs and improvement areas | Frontend review checklist |

Code0 supported the development process, while implementation decisions and review of its output remained part of the developer's work.

### Code0 Development Evidence

![Code0 Development Evidence](<screenshots/code0 1.png>)

## Known Limitations and Future Improvements

- **Gmail access is user-specific:** Each user must authorise the application using their own Google account and grant the requested Gmail read-only permission. Renewly does not use a shared Gmail inbox.
- **Google OAuth Testing Mode:** The current Google OAuth consent screen is configured in Testing mode. Only Google accounts added 
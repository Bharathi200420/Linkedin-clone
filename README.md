This README is already strong. I’d make a few changes before using it as the final `README.md`:

* Fix the folder-tree alignment.
* Clarify that Google OAuth uses the **Web application** client ID for your current Expo setup.
* Mention that `.env` is intentionally excluded from Git.
* Make the database migration section clearer instead of saying “ALTER TABLE statements provided during development.”
* Add a **Current Status** section.
* Add a **Security** section because you’ve recently done the JWT-authenticated-user security pass.
* Mention Android/USB development more clearly.
* Avoid claiming features that are only partially implemented if you haven’t verified them yet.

A polished version would be:

# LinkedIn Clone — Mobile Application

A full-stack cross-platform mobile application inspired by LinkedIn, built with **React Native + Expo** for the mobile frontend and **Node.js/Express + MySQL** for the backend.

The application provides real authentication, a dynamic social feed, profiles, connections, messaging, notifications, job listings, groups, saved posts, search, and daily puzzle games with leaderboards.

> **Academic / Learning Project:** This project is independently developed for educational purposes and is not affiliated with or endorsed by LinkedIn Corporation.

## Tech Stack

| Layer                   | Technology           |
| ----------------------- | -------------------- |
| Mobile                  | React Native + Expo  |
| Navigation              | React Navigation     |
| Backend                 | Node.js + Express.js |
| Database                | MySQL                |
| Database Management     | MySQL Workbench      |
| Authentication          | JWT + bcrypt         |
| Google Authentication   | Google OAuth 2.0     |
| Real-time Communication | Socket.IO            |
| Image Uploads           | Multer               |
| Email                   | Nodemailer           |
| State Management        | React Context API    |
| API Client              | Axios                |
| Development Device      | Android + Expo Go    |

## Project Structure

```text
LinkedIn Clone/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   ├── email.js
│   │   ├── socket.js
│   │   └── upload.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── connections.js
│   │   ├── groups.js
│   │   ├── jobs.js
│   │   ├── messages.js
│   │   ├── notifications.js
│   │   ├── posts.js
│   │   ├── puzzles.js
│   │   ├── savedPosts.js
│   │   ├── search.js
│   │   └── users.js
│   │
│   ├── uploads/
│   │   ├── profile/
│   │   ├── cover/
│   │   └── posts/
│   │
│   ├── schema.sql
│   ├── .env
│   ├── .env.example
│   └── server.js
│
├── mobile/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.js
│   │   │   └── socket.js
│   │   │
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── navigation/
│   │   ├── screens/
│   │   └── theme/
│   │
│   ├── App.js
│   └── package.json
│
└── README.md
```

## Prerequisites

Install the following before running the project:

* Node.js and npm
* MySQL Server
* MySQL Workbench
* Android device
* Expo Go
* Android Debug Bridge (ADB)
* USB cable
* Google Cloud OAuth credentials, if Google Sign-In is required

## Database Setup

1. Open **MySQL Workbench**.
2. Create the project database.
3. Open:

```text
backend/schema.sql
```

4. Execute the schema.

The database should use:

```text
Database: linkedin_clone
Host: localhost
Port: 3306
```

The schema contains the tables required for authentication, users, posts, comments, likes, connections, notifications, messages, jobs, groups, saved posts, profile views, puzzles, and related features.

If your local database requires additional migrations from later development, apply those SQL changes after running the base schema.

## Backend Setup

Open PowerShell:

```powershell
cd "D:\LinkedIn Clone\backend"
npm install
```

Create the environment file:

```powershell
copy .env.example .env
```

Update `.env` with your local configuration:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=linkedin_clone
DB_PORT=3306

JWT_SECRET=your_secure_jwt_secret

EMAIL_USER=youraddress@gmail.com
EMAIL_PASS=your16charAppPassword

GOOGLE_CLIENT_ID=your_google_web_client_id.apps.googleusercontent.com
```

### Important

Do **not** commit `.env` to Git.

The `.env` file contains private credentials such as:

* MySQL password
* JWT secret
* Email credentials
* Google OAuth credentials

The repository should contain `.env.example`, not your real `.env`.

## Start the Backend

From the backend directory:

```powershell
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

When using an Android device through ADB reverse, the phone can access the backend through the reversed port.

## Mobile Setup

Open a second PowerShell terminal:

```powershell
cd "D:\LinkedIn Clone\mobile"
npm install
```

### Android Device Setup

Connect the Android phone using USB and enable:

* Developer Options
* USB Debugging

Check the device:

```powershell
adb devices
```

The device should appear as:

```text
device
```

If it shows:

```text
unauthorized
```

unlock the phone and accept the USB debugging authorization prompt.

### Reverse the Development Ports

Run:

```powershell
adb reverse tcp:8081 tcp:8081
adb reverse tcp:5000 tcp:5000
```

Then start Expo:

```powershell
npx expo start -c
```

Press:

```text
a
```

to open the application on the connected Android device.

> `adb reverse` needs to be configured again after reconnecting the device or restarting the relevant development session.

## Google Sign-In

Google Sign-In uses a Google Cloud OAuth 2.0 client.

For the current Expo development setup, configure the **Web application** OAuth client ID.

Set the client ID in the mobile configuration:

```text
mobile/src/config/googleAuth.js
```

Example:

```javascript
export const GOOGLE_WEB_CLIENT_ID =
  "your_google_web_client_id.apps.googleusercontent.com";
```

The backend also requires the corresponding Google client ID in `.env`:

```env
GOOGLE_CLIENT_ID=your_google_web_client_id.apps.googleusercontent.com
```

A valid Google OAuth configuration is required for Google Sign-In to work.

## Authentication & Security

The application uses:

* JWT-based authentication
* bcrypt password hashing
* Protected backend routes
* Authenticated user identification through JWT
* Password-reset codes through email
* Google OAuth authentication
* Protected user-specific operations

Authenticated routes use the JWT-derived user ID rather than trusting a client-provided `user_id` for the current authenticated user.

For example:

```text
req.userId
```

is used to identify the logged-in user where appropriate, while legitimate target identifiers such as:

```text
target_user_id
```

remain available for operations involving another user.

## Features

### Authentication

* User registration
* User login
* JWT authentication
* Password hashing
* Forgot password
* Email password-reset codes
* Password reset
* Google Sign-In
* Protected API routes

### Home Feed

* Real posts from MySQL
* Create posts
* Image posts
* Like/unlike posts
* Comments
* Comment lists
* Repost
* Repost attribution
* Save posts
* Edit own posts
* Delete own posts
* Post menus and actions

### Profiles

Users can manage:

* Name
* Headline
* Location
* About
* Profile picture
* Cover picture
* Experience
* Education
* Certifications
* Skills
* Interests

The profile also displays real:

* Connection count
* Profile view count

### Public Profiles

Users can:

* View another user's profile
* Send connection requests
* View connection status
* Message accepted connections
* Increment profile views

### Search

Search supports real backend data including:

* Users
* Posts

Search results can navigate to the corresponding profile or post.

### Connections / Network

Users can:

* Send connection requests
* Accept requests
* Reject requests
* View invitations
* View connections
* Receive People You May Know suggestions

Suggestions exclude users who are already connected where applicable.

### Notifications

Notifications use **Socket.IO** for real-time in-app updates.

Supported functionality includes:

* Per-user notification rooms
* Real-time notifications
* Notification badge
* Unread notification count
* Mark as read
* Persistent notification state
* Navigation from notifications

### Messaging

The application supports one-to-one messaging between accepted connections.

Messaging uses:

* Socket.IO
* MySQL persistence
* Connection validation

Users cannot start restricted conversations with users who are not accepted connections.

### Jobs

Users can:

* Search jobs
* View job details
* Post free jobs
* Track their own job postings
* Save search preferences
* Maintain search history

### Groups

Users can:

* Create groups
* Join groups
* Leave groups

> Group discussions and in-group posts are planned for a future enhancement.

### Puzzle Games

The application contains four simplified daily games:

1. Sudoku-style puzzle
2. Path-connect puzzle
3. Word-search puzzle
4. Pattern-fill puzzle

The system supports:

* Daily play limits
* Consecutive-day streaks
* Scores
* Leaderboards
* Connection-based leaderboard data

### Theme

The application supports:

* Dark mode
* Light mode
* React Context-based theme management
* Theme persistence across application screens

### Settings

Settings include:

* Theme selection
* Autoplay preference
* Sound preference
* Sign out
* Permanent account deletion

## Real-Time Architecture

```text
React Native Mobile App
          │
          │ REST API
          ▼
     Express Server
          │
     ┌────┴────┐
     │         │
   MySQL   Socket.IO
               │
               ▼
        Real-Time Events
        ├── Notifications
        └── Messages
```

## Image Upload Architecture

```text
Mobile App
    │
    │ multipart/form-data
    ▼
Express Backend
    │
    ▼
Multer
    │
    ▼
backend/uploads/
    ├── profile/
    ├── cover/
    └── posts/
```

## Environment Variables

The backend requires environment-specific configuration.

Example:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=linkedin_clone
DB_PORT=3306
JWT_SECRET=
EMAIL_USER=
EMAIL_PASS=
GOOGLE_CLIENT_ID=
```

Never commit real credentials.

## Known Limitations

* Puzzle games use simplified original mechanics rather than exact replicas of proprietary LinkedIn or third-party games.
* Push notifications through Firebase Cloud Messaging are not currently implemented.
* Notifications are currently delivered in-app through Socket.IO.
* Job postings do not currently include applicant tracking.
* Resume uploads for job applications are not currently implemented.
* Groups do not yet support full in-group posts/discussions.
* Identity verification and demographic settings are placeholder functionality.
* Google Sign-In requires valid Google Cloud OAuth credentials.
* The application is currently primarily tested using an Android device with Expo Go and ADB.

## Current Development Status

The project currently contains the major application modules required for a LinkedIn-style social platform:

* Authentication
* User profiles
* Feed and posts
* Connections
* Notifications
* Messaging
* Search
* Jobs
* Groups
* Saved posts
* Profile views
* Daily puzzle games
* Theme management
* Settings

The project is being developed incrementally, with backend security, API reliability, image handling, authentication, and mobile UI integration being actively refined.

## Git Configuration

The repository should exclude local and generated files such as:

```text
node_modules/
.env
uploads/
.expo/
```

A `.gitignore` file should be committed so that credentials and generated files are not accidentally pushed.

## License

This project is an **academic and learning project**.

It is not affiliated with, sponsored by, or endorsed by LinkedIn Corporation.

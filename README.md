# Secure Connect and Communication Platform
**Course:** Web Dev III · **Lab:** 4 · **Unit:** 4

A Node.js backend practical implementing account registration, secure login, JWT authentication, role-based access control, protected personal notes, and real-time chat using Socket.IO.

## 1. Requirements covered

| Lab requirement | Implementation |
|---|---|
| Signup and login | `POST /api/auth/signup`, `POST /api/auth/login` |
| Password security | Passwords hashed and verified with bcrypt; plaintext passwords are never stored |
| JWT authentication | Signed access token, expiry, issuer validation |
| Protected routes | Bearer-token middleware on profile, notes and admin routes |
| RBAC | `user` and `admin` roles; admin-only user listing |
| Secure Notes API | Create, read, update and delete; every query is scoped to the signed-in owner |
| Real-time communication | Socket.IO with JWT handshake authentication and named chat rooms |
| Event-driven features | Node.js `EventEmitter` logs registration, note creation and chat activity |
| Environment variables | dotenv; secrets and database settings are read from `.env` |
| Data persistence | MongoDB collections: `users`, `notes`, `messages` |

The project uses no pre-built authentication or chat boilerplate. Authentication and authorization middleware are implemented in this project.

## 2. Technology

- Node.js 18.17+
- Express
- MongoDB (MongoDB Node.js driver)
- bcrypt
- jsonwebtoken
- dotenv
- Socket.IO

## 3. Project structure

```text
secure-connect-platform/
├── src/
│   ├── config/          # environment and database setup
│   ├── middleware/      # JWT authentication and RBAC
│   ├── routes/          # auth, notes and admin APIs
│   ├── services/        # EventEmitter events
│   ├── socket/          # authenticated Socket.IO chat
│   ├── utils/           # validation and JWT helpers
│   ├── app.js
│   └── server.js
├── tests/               # validation tests
├── .env.example
├── SecureConnect.postman_collection.json
├── package.json
└── README.md
```

## 4. Setup and run

### Prerequisites
1. Install Node.js 18.17 or later.
2. Start a local MongoDB server, or create a MongoDB Atlas database.
3. Open this project folder in VS Code.

### Commands

```bash
npm install
```

Copy `.env.example` to `.env` and set a private JWT secret (at least 32 characters). Keep `.env` private and do not upload it to GitHub.

```bash
# Start MongoDB locally first, then:
npm start
```

The API runs at `http://localhost:5000` by default. Open that address to see the service information.

For development with automatic restart:

```bash
npm run dev
```

Run the included validation tests:

```bash
npm test
```

## 5. Environment configuration

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `DB_NAME` | Database name |
| `JWT_SECRET` | Private signing secret; minimum 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime (default `1d`) |
| `BCRYPT_ROUNDS` | bcrypt work factor (clamped to 10–14) |
| `ADMIN_EMAIL` | Optional email that receives the admin role on signup |
| `NODE_ENV` | Runtime environment |

For the lab demo, set `ADMIN_EMAIL` to the email you will register as the administrator **before** creating that account. All other newly registered accounts receive the `user` role.

## 6. API reference

Base URL: `http://localhost:5000`

All request and response bodies use JSON. Protected routes require:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register a new account |
| POST | `/api/auth/login` | Public | Verify credentials and receive JWT |
| GET | `/api/auth/me` | JWT | Get current account details |

**Signup body**
```json
{
  "username": "student01",
  "email": "student01@example.com",
  "password": "StrongPass123"
}
```

**Login body**
```json
{
  "email": "student01@example.com",
  "password": "StrongPass123"
}
```

Copy the `token` from the login response. Use it as a Bearer token for protected API requests.

### Notes API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/notes` | JWT | List only your notes |
| POST | `/api/notes` | JWT | Create a note |
| GET | `/api/notes/:id` | JWT | Read one of your notes |
| PUT | `/api/notes/:id` | JWT | Update one of your notes |
| DELETE | `/api/notes/:id` | JWT | Delete one of your notes |

**Create/update body**
```json
{
  "title": "My First Note",
  "content": "This is my first secure note."
}
```

A user cannot read, update or delete another user's note. A note outside the signed-in user's ownership is returned as `404`, avoiding disclosure of another user's records.

### Admin API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/admin/users` | Admin JWT | List registered users without password hashes |

A normal user receives `403 Forbidden` from this endpoint.

## 7. Real-time chat (Socket.IO)

Connect to `http://localhost:5000` with the Socket.IO client and pass the JWT during the handshake:

```javascript
const socket = io("http://localhost:5000", {
  auth: { token: "PASTE_LOGIN_TOKEN_HERE" }
});
```

Available rooms: `general`, `study`, `projects`.

```javascript
socket.emit("room:join", "general", (result) => {
  console.log(result);
});

socket.emit("chat:message", {
  room: "general",
  message: "Hello everyone!"
}, (result) => {
  console.log(result);
});

socket.on("chat:message", (message) => {
  console.log(message.username, message.message);
});
```

The server authenticates the connection before accepting chat events. A socket must join an allowed room before sending a message. Messages are saved in MongoDB and broadcast only to that room.

## 8. Suggested practical demonstration

1. Start MongoDB and run `npm start`.
2. Register a normal user using the signup endpoint.
3. Log in and copy the returned JWT.
4. Call `GET /api/notes` without a token. Expected: `401` and `Access token is required.`
5. Call the same endpoint with a valid token. Expected: `200` and the user's notes.
6. Create, list, update and delete a note.
7. Register/log in with the configured `ADMIN_EMAIL`; call `/api/admin/users`. Expected: `200` for admin and `403` for a normal user.
8. Open two Socket.IO clients with valid tokens, join `general`, and send a message. Both room members should receive the message.
9. Observe server logs for `user:registered`, `note:created` and `chat:message` events.

A Postman collection is included as `SecureConnect.postman_collection.json`. Import it into Postman, set the collection variables if needed, and run the requests in order. The login request automatically saves the JWT to the collection variable.

## 9. Expected response examples

**Successful signup — HTTP 201**
```json
{
  "message": "User registered successfully.",
  "user": {
    "id": "generated-mongodb-id",
    "username": "student01",
    "email": "student01@example.com",
    "role": "user"
  }
}
```

**Login — HTTP 200**  
Returns `token`, `tokenType`, `expiresIn`, and the user's public profile.

**Protected route without token — HTTP 401**
```json
{ "message": "Access token is required." }
```

**Forbidden admin route — HTTP 403**
```json
{ "message": "You do not have permission to access this resource." }
```

## 10. Security and design notes

- Passwords are stored as bcrypt hashes, never as plaintext.
- Login uses a generic error message for incorrect email/password.
- JWTs have an expiry and a fixed issuer.
- Protected routes reload the user from MongoDB, so deleted accounts cannot keep using old tokens.
- Role checks are enforced by middleware on the server, not by the client.
- Note operations always include the authenticated owner ID in their database query.
- Input sizes and basic formats are validated.
- `.env` is excluded from version control by `.gitignore`.
- The Socket.IO handshake is authenticated, rooms are allow-listed, and message length is limited.

## 11. Lab rubric alignment

| Rubric criterion | Evidence in this project |
|---|---|
| Functionality — 1.5 | Signup/login, bcrypt, JWT, protected profile, RBAC, complete Notes CRUD, persistent chat, EventEmitter |
| API Design — 0.5 | Resource-based routes, HTTP methods/status codes, JSON responses, validation and consistent error messages |
| Clean Code — 0.5 | Split config/middleware/routes/services/utils, reusable validation and token helpers, comments/docs, tests |

**Total: 2.5 marks**

## 12. Troubleshooting

- **MongoDB connection error:** confirm MongoDB is running and `MONGODB_URI` is correct.
- **JWT secret error:** set a `JWT_SECRET` of at least 32 characters in `.env`.
- **Port already in use:** change `PORT` in `.env`.
- **Admin route returns 403:** check that `ADMIN_EMAIL` was set before registering that email, then log in again.
- **Socket connection rejected:** send a valid, unexpired JWT in `auth.token`.

---
Prepared as a Lab 4 learning project. Review the code and practise the demonstration steps so you can explain each module during evaluation.

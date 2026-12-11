# Secure Connect & Communication Platform (Web Dev III - Lab 4)

Node.js + Express backend with JWT auth, bcrypt hashing, RBAC, a protected Notes API,
real-time chat (Socket.IO), EventEmitter-driven events, and dotenv config. Data: MongoDB (mongoose).

## Setup
```bash
npm install
# edit .env if needed (MongoDB must be running locally, or use an Atlas URI)
npm start
```
Server: http://localhost:5000  (chat tester page: http://localhost:5000)

## Project structure
```
server.js              entry point
config/db.js           MongoDB connection
models/                User, Note, Message
middleware/auth.js     authenticate (JWT) + authorizeRoles (RBAC)
routes/                auth, notes, admin, chat
sockets/chat.js        Socket.IO (JWT-authenticated, rooms)
events/                EventEmitter instance + listeners
utils/                 token + cookie helpers
public/index.html      simple browser chat tester
```

## API
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/signup | - | Register (`username`, `email`, `password`) -> 201 |
| POST | /api/auth/login | - | Returns JWT in body and `token` cookie |
| POST | /api/auth/logout | - | Clears cookie |
| GET | /api/auth/me | JWT | Current user |
| POST | /api/notes | JWT | Create note (`title`, `content`) |
| GET | /api/notes | JWT | List my notes |
| GET/PUT/DELETE | /api/notes/:id | JWT | Read / update / delete my note |
| GET | /api/admin/users | JWT + admin | List all users |
| GET | /api/admin/notes | JWT + admin | List all notes |
| DELETE | /api/admin/users/:id | JWT + admin | Delete user + their notes |
| GET | /api/chat/:room | JWT | Last 50 messages in a room |

Send the token as `Authorization: Bearer <token>` or as the `token` cookie (as in the lab screenshots).

## Test in Postman (matches the lab figures)
1. `POST /api/auth/signup` body `{"username":"victor","email":"victor@example.com","password":"123456"}` -> 201 `User registered`
2. `POST /api/auth/login` same email/password -> copy token
3. `GET /api/notes` with no token -> 403 `No token provided`
4. `POST /api/notes` with token, body `{"title":"My First Note","content":"..."}` -> 201
5. `GET /api/notes` with token -> 200 list

## Socket.IO events
Connect with `io(url, { auth: { token } })`.
- client -> server: `joinRoom(room)`, `leaveRoom(room)`, `chatMessage({room, text})`, `typing({room})`
- server -> client: `joined`, `chatMessage`, `systemMessage`, `typing`, `errorMessage`

## Admin role
Sign up with the email set as `ADMIN_EMAIL` in `.env` to get the `admin` role (nobody can self-assign it via the request body).

## EventEmitter events (events/listeners.js)
`user:registered`, `user:loggedIn`, `user:loginFailed`, `note:created`, `note:deleted`, `chat:message`

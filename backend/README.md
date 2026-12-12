# Riven Backend

The backend provides account authentication and profile management, plus protected practice-attempt storage, scorecards, history, and statistics. The frontend keeps the Mistake Notebook, ATS score, badges, and Daily Challenge in `localStorage` for now.

## Setup

1. Install Node.js 20.19.0 or newer.
2. Create a MongoDB Atlas project and cluster. Under **Database Access**, create a database user and save its password. Under **Network Access**, add your current IP address. For development only, you can allow `0.0.0.0/0`; restrict this to trusted addresses before production.
3. In Atlas, open **Connect → Drivers** and copy the connection URI. Replace the password and database name in the URI, URL-encoding special characters in the password if needed.
4. Copy `.env.example` to `.env` and set `MONGO_URI`, a long random `JWT_SECRET`, and `CLIENT_ORIGIN`. `CLIENT_ORIGIN` accepts comma-separated origins, for example `http://127.0.0.1:5500,https://your-riven-site.vercel.app`. Do not commit `.env`.
5. From this directory, install dependencies and start the API:

   ```sh
   npm install
   npm run dev
   ```

   `npm run dev` uses nodemon. For a regular start, use:

   ```sh
   npm start
   ```

6. Serve the frontend at an origin listed in `CLIENT_ORIGIN` (for example, with VS Code Live Server at `http://127.0.0.1:5500`). The frontend API URL is configured at the top of `script.js`.

The health endpoint is available at `http://localhost:5000/api/health`.

## Endpoints

| Method | Path | Auth | Example request | Success response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | No | No body | `{"status":"ok"}` |
| `POST` | `/api/auth/register` | No | `{"name":"Sam Lee","email":"sam@example.com","password":"example-pass-8","degree":"B.Tech","branch":"Computer Science","graduationYear":"2027","targetRoles":["SDE"]}` | `201 {"success":true,"token":"<jwt>","user":{"id":"<id>","name":"Sam Lee","email":"sam@example.com","degree":"B.Tech","branch":"Computer Science","graduationYear":"2027","targetRoles":["SDE"],"createdAt":"<date>"}}` |
| `POST` | `/api/auth/login` | No | `{"email":"sam@example.com","password":"example-pass-8"}` | `200 {"success":true,"token":"<jwt>","user":{...}}` |
| `GET` | `/api/auth/me` | Bearer token | `Authorization: Bearer <jwt>` | `200 {"success":true,"user":{...}}` |
| `PUT` | `/api/auth/me` | Bearer token | `Authorization: Bearer <jwt>` and `{"name":"Sam Lee","targetRoles":["SDE","Core"]}` | `200 {"success":true,"user":{...}}` |
| `POST` | `/api/attempts` | Bearer token | `{"type":"drive","track":"mnc","rounds":[{"key":"aptitude","skipped":false,"difficulty":"Medium","questionCount":10,"correct":8,"durationSec":420},{"key":"core","skipped":true,"difficulty":"Medium","questionCount":0,"correct":0,"durationSec":0}]}` | `201 {"success":true,"attempt":{"id":"<id>","overallScore":80,...}}` |
| `GET` | `/api/attempts?page=1&limit=10&type=drive&track=mnc` | Bearer token | Query parameters are optional | `200 {"success":true,"attempts":[...],"page":1,"totalPages":1,"total":1}` |
| `GET` | `/api/attempts/:id` | Bearer token | `Authorization: Bearer <jwt>` | `200 {"success":true,"attempt":{"id":"<id>",...}}`; other users' attempts return `404` |
| `DELETE` | `/api/attempts/:id` | Bearer token | `Authorization: Bearer <jwt>` | `200 {"success":true,"message":"Attempt deleted."}`; other users' attempts return `404` |
| `GET` | `/api/attempts/stats?tzOffset=-300` | Bearer token | `tzOffset` is the local UTC offset in minutes | `200 {"success":true,"sessions":2,"avgOverallScore":75,"bestRound":{...},"weakestRound":{...},"avgClarity":81,"currentStreak":2,"longestStreak":2,"lastActiveDate":"<date>","roundAverages":[...]}` |
| `POST` | `/api/attempts/import` | Bearer token | `{"attempts":[{"label":"Full placement drive","track":"mnc","rounds":{"aptitude":{"score":80,"max":10}}}]}` | `200 {"success":true,"imported":1,"skipped":0}` |

Attempt create/import bodies accept optional `speech`, `star`, and `feedback` fields. The server validates request data, ignores client-supplied scores, and derives round and overall scores itself. Writes are limited to 60 requests per authenticated user/IP per 15-minute window.

### Server-side scoring weights

| Round | MNC | Startup |
| --- | ---: | ---: |
| Aptitude | 30% | 10% |
| CS Core | 30% | 20% |
| DSA | 20% | 35% |
| Interview | 20% | 35% |

For each active round, score is `correct / questionCount * 100`. Skipped rounds do not contribute, and remaining weights are re-normalized to 100%.

Authentication errors and validation failures use JSON such as:

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

Registration returns `409` if the email is already in use. Requests to `/api/auth` are limited to 20 per IP in each 15-minute window.

## Manual Postman checklist

Use `http://localhost:5000` as the base URL and send JSON requests with the `Content-Type: application/json` header. Register and log in first, then set `Authorization: Bearer <token>` for protected requests.

1. **Register:** `POST /api/auth/register` with the register example above. Expect `201`, a token, and a user object without `passwordHash`.
2. **Duplicate registration:** resend the same request. Expect `409` and `success: false`.
3. **Login:** `POST /api/auth/login` with the registered email and password. Expect `200`; copy the returned token.
4. **Wrong password:** repeat login with a wrong password. Expect `401` and the message `Invalid email or password`.
5. **No token:** `GET /api/auth/me` without an Authorization header. Expect `401`.
6. **Valid token:** `GET /api/auth/me` with `Authorization: Bearer <token>`. Expect `200` and the user object without `passwordHash`.
7. **Create with a skipped round:** `POST /api/attempts` using the MNC drive example above. Expect `201`; the active Aptitude score is 80 and the skipped Core round does not affect the overall score. Add `overallScore: 0` to the request to confirm the server still computes the result.
8. **Invalid score:** `POST /api/attempts` with a round score of `150`. Expect `400` and `success: false`.
9. **Paginated history:** create at least two attempts and request `GET /api/attempts?page=1&limit=1`. Expect one result, `page: 1`, and the correct `total`/`totalPages`.
10. **Ownership:** create an attempt with one account, then request and delete its ID while authenticated as a second account. Both requests should return `404`.
11. **Streak statistics:** create attempts on two consecutive local calendar days (or set test data with those dates), then request `/api/attempts/stats?tzOffset=<your-minutes>`. Expect `sessions: 2`, `currentStreak: 2`, and `longestStreak: 2`.
12. **Import:** `POST /api/attempts/import` with an `attempts` array containing one legacy history record. Expect `imported: 1`, `skipped: 0`; invalid legacy entries should increase `skipped` without failing valid imports.

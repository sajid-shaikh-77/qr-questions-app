# Ask Majlis

Ask Majlis is a responsive React app for anonymous question submission and an authenticated admin question queue. Visitors can submit a written question or record audio; admins can review, select, inspect, and soft-delete questions.

## Development

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Available checks:

```sh
npm run lint
npm run build
```

## Backend configuration

Set these Vite environment variables before starting or building the frontend:

```env
VITE_API_URL=https://your-backend.example.com
VITE_QUESTION_ROOM=room:main
```

`VITE_API_URL` should be the backend origin. An existing `/api/v1` suffix is also accepted and removed by the shared API client. `VITE_QUESTION_ROOM` must identify an active backend question room; it defaults to `room:main`.

The backend must allow the deployed frontend origin through CORS. Use HTTPS for production.

## Question API

The shared Axios client sends the stored admin access token as a bearer token. Public submissions do not require authentication.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/questions` | Submit text and/or recorded audio |
| `POST` | `/api/v1/admin/login` | Admin login |
| `POST` | `/api/v1/admin/change-password` | Change the authenticated admin password |
| `GET` | `/api/v1/admin/questions` | Fetch pending questions |
| `GET` | `/api/v1/admin/questions/selected` | Fetch selected questions |
| `GET` | `/api/v1/admin/questions/:questionId` | Fetch question details |
| `PATCH` | `/api/v1/admin/questions/:questionId/select` | Move a pending question to selected |
| `DELETE` | `/api/v1/admin/questions/:questionId` | Soft-delete a question |

Audio recordings are sent as data URLs to the backend (this frontend does not upload directly to Cloudinary). The API accepts text up to 5,000 characters, audio data URLs up to 900,000 characters, and request bodies up to 1 MB. The backend submission rate limit is 10 requests per IP per 15 minutes.

## Installable app

The production build includes a PWA manifest and service worker. Deploy over HTTPS to enable installation. On iOS, use Safari's **Share → Add to Home Screen** option.

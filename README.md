# TaskFlow frontend

TaskFlow is a React/Vite dashboard for the TaskFlow API. Configure
`VITE_API_BASE_URL` as the backend HTTPS URL including `/api` before building.
Copy `.env.example` to an untracked `.env` for local builds. For Azure Static
Web Apps, set the GitHub repository variable `VITE_API_BASE_URL`; both existing
deployment workflows validate and pass it to the Vite build. The URL is public
configuration, not a secret. Never add Cosmos DB credentials, JWT secrets, or
Key Vault credentials to frontend environment variables.

```bash
npm ci
npm run lint
npm run build
npm run dev
```

Vite writes the production site to `dist`. Publish that directory to the
existing Azure Static Web App. Configure the backend's `FRONTEND_URL` with the
Static Web App's exact origin so its CORS policy allows the frontend.

See the [backend API and deployment guide](https://github.com/Muhammadhashim10/task-manager-backend/blob/cosmos-db-integration/README.md).

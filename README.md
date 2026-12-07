# Appointment Scheduler

A college-level appointment booking app built with React, Express, Node.js, and
MongoDB. Customers can browse services, book available times, and manage their
appointments. Administrators can manage services and business hours, review
bookings, and update appointment status. Both roles have a month calendar for
browsing appointment dates and statuses; unavailable booking times are visibly
disabled.

## Run locally

Make sure MongoDB is running. The example connection string points to a local
MongoDB server; for Atlas, replace `MONGO_URI` with your own connection string
and keep its credentials private.

In PowerShell, create the backend environment file and set a private random
`JWT_SECRET` in it before starting:

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npm.cmd install
npm.cmd run dev
```

Copy the printed random value into `JWT_SECRET` in `backend/.env`. The backend
connects to MongoDB before it starts listening. Its health check is at
`http://localhost:5000/api/health` unless you change `PORT`.

In another PowerShell terminal, start the React app:

```powershell
cd frontend
npm.cmd install
npm.cmd start
```

Vite runs the frontend at `http://localhost:5173` by default. Set
`VITE_API_URL` in `frontend/.env` if the backend uses a different port.
If a port is already in use, choose a free `PORT` in `backend/.env` and set
`VITE_API_URL` to the same backend port.

## Deploy to Vercel

Deploy the frontend and backend as **two Vercel projects** from the same
repository:

1. Create a Vercel project for the backend and set its **Root Directory** to
   `backend`. Add `MONGO_URI` (your MongoDB Atlas connection string) and
   `JWT_SECRET` (a long, random secret) under **Settings → Environment
   Variables**. Deploy it, then check
   `https://<backend-deployment>.vercel.app/api/health`.
2. Create another Vercel project for the frontend and set its **Root
   Directory** to `frontend`. Set the build command to `npm run build`, the
   output directory to `dist`, and add
   `VITE_API_URL=https://<backend-deployment>.vercel.app/api`. Deploy the
   frontend. The `frontend/vercel.json` rewrite supports client-side routes.

Set environment variables for each Vercel environment you use (Production,
Preview, or Development), and redeploy after changing them. In MongoDB Atlas,
allow connections from Vercel in **Network Access**; Vercel serverless
functions do not have a single fixed outbound IP by default. Keep the database
credentials and `JWT_SECRET` out of the frontend project.

## Create an administrator

New registrations are customers by default. Register the account that should
own the business, then promote that account from the backend folder:

```powershell
npm.cmd run make-admin -- owner@example.com
```

Log out and back in so the app loads the new role. Administrators can create
services and set the days and hours each service is available.

To add the starter services (including those shown in the UI preview), run
this from the backend folder. It only creates services that do not already
exist and does not change existing service details:

```powershell
npm.cmd run seed-services
```

Appointment statistics and customer bookings are always loaded from MongoDB;
the app does not add fake appointment history.

## Main API routes

- `POST /api/auth/register` and `POST /api/auth/login` manage customer accounts.
- `/api/services` lists services; administrators can create, edit, and remove
  services.
- `/api/appointments/availability` returns open times and slot availability.
- `/api/appointments` supports customer booking and administrator management.
- `/api/appointments/stats` returns administrator dashboard counts.

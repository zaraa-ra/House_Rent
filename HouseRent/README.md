# HouseRent

A house rental web application built with the MERN stack (MongoDB, Express, React, Node.js).
Owners list their properties, renters send booking requests, and an admin approves owners.

## Requirements

- Node.js 20.19 or newer
- MongoDB 7 or newer, running locally or on MongoDB Atlas

## Run it locally

**1. Server**

```bash
cd server
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run seed             # optional demo data, WARNING: clears the database first
npm start                # http://localhost:8000
```

Edit `.env` before the first start: set `MONGO_URI` (local or Atlas) and a long random `JWT_SECRET`.

**2. Client**, in a second terminal

```bash
cd client
npm install
npm start                # http://localhost:5173
```

## Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@houserent.test | Admin123! |
| Owner | owner@houserent.test | Owner123! |
| Owner waiting for approval | nadia@houserent.test | Owner123! |
| Renter | renter@houserent.test | Renter123! |

These accounts are for local demonstration only. Do not run the seed on a public database.

## Deploy to Vercel

The client and the API run in one Vercel project. `vercel.json` and `api/index.js` contain the setup.

1. Import this repository in Vercel and leave **Root Directory** empty.
2. Under **Storage**, create a MongoDB Atlas database and connect it to the project.
   This adds `MONGODB_URI`. You can also add your own connection string as `MONGO_URI`.
3. Under **Environment Variables**, add `JWT_SECRET` (long random text) and `DEMO_PASSWORD`
   (at least 8 characters).
4. Redeploy.

On the first visit, an empty database is filled with the demo data. All demo accounts then use
`DEMO_PASSWORD` instead of the passwords above. On Vercel, uploaded photos are stored in MongoDB,
and one request can hold about 4 MB of photos.

## Tests

```bash
cd server
npm test
```

The tests need a running MongoDB. They use and then drop a separate database, `houserent_test`
(change it with `TEST_MONGO_URI`).

## Structure

```
api          entry point for Vercel
client/src   api, components, context, pages
server       config, controllers, middlewares, models, routes, tests, uploads
```

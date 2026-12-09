# Masjidun Noor – Official Website

A production-oriented MERN informational website for Masjidun Noor Jumma Masjid, Poovarasankulam, Murunkan, Sri Lanka.

## Features

- Responsive mosque website with sticky navigation and mobile menu
- Prayer times fetched from MongoDB
- Announcements and gallery APIs
- Manual bank donation information with copy and WhatsApp enquiry actions
- SEO metadata, semantic HTML, loading states and lightbox gallery
- Public REST API with Mongoose validation and centralized error handling

## Technology

- React 19, Vite, React Router, Axios, Lucide and React Helmet Async
- Tailwind CSS plugin plus project CSS
- Node.js, Express, Mongoose and MongoDB Atlas

## Project Structure

```text
client/
  public/
  src/
    components/common/
    components/gallery/
    pages/
    services/
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  scripts/
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas cluster or local MongoDB

## Installation

```bash
npm install
npm install --prefix client
npm install --prefix server
npm install --save-dev concurrently
```

## MongoDB Configuration

1. Create a MongoDB Atlas database and database user.
2. Copy `server/.env.example` to `server/.env`.
3. Set `MONGO_URI` to your Atlas connection string.
4. Set `CLIENT_URL` to the frontend origin.
5. Optionally run `npm run seed --prefix server` to initialize the verified mosque profile.

Copy `client/.env.example` to `client/.env` and set `VITE_API_URL` if needed.

Never commit real `.env` files or database credentials.

## Development

Run both applications from the repository root:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

Individual commands:

```bash
npm run dev --prefix client
npm run dev --prefix server
```

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/masjid` | Mosque information |
| GET | `/api/prayer-times` | Latest prayer schedule |
| GET | `/api/announcements` | Announcements newest first |
| GET | `/api/announcements/:id` | Announcement by ID |
| GET | `/api/gallery` | Gallery entries |
| GET | `/api/donation-info` | Donation and bank information |

## Official Content

The application intentionally does not invent:

- Prayer timings
- Masjid history
- Phone number or email
- WhatsApp number
- Google Maps link
- Bank name or account details

Authorized committee members should enter verified values in MongoDB. Missing values are shown as clearly labelled placeholders.

## Deployment

- Deploy the `client` directory to a static host and set `VITE_API_URL` to the production API URL.
- Deploy `server` to a Node.js host and configure `MONGO_URI`, `CLIENT_URL`, `PORT` and `NODE_ENV=production`.
- Configure the frontend host for SPA fallback to `index.html`.
- Add HTTPS and a reverse proxy if serving both applications from one domain.

## Screenshots

Add deployment screenshots here once official photography is approved.

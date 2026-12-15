# Masjidun Noor – Official Website

A production-oriented MERN informational website for Masjidun Noor Jumma Masjid, Poovarasankulam, Murunkan, Sri Lanka.

## Features

- Responsive mosque website with sticky navigation and mobile menu
- Prayer times fetched from MongoDB
- Announcements and gallery APIs
- Committee-only announcement creation with token-protected administration
- PDF and JPEG announcement attachments stored with MongoDB records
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

If the backend reports an Atlas DNS SRV lookup error, test the cluster hostname from PowerShell (replace the example hostname with the hostname from your URI):

```powershell
Resolve-DnsName -Name '_mongodb._tcp.cluster0.example.mongodb.net' -Type SRV
Resolve-DnsName -Server 1.1.1.1 -Name '_mongodb._tcp.cluster0.example.mongodb.net' -Type SRV
```

If the system resolver fails but a permitted public resolver succeeds, either fix the machine/network DNS settings or set `MONGO_DNS_SERVERS` in `server/.env` to an approved comma-separated DNS resolver IP list. Restart the backend from the repository root with `npm run dev --prefix server`; the server loads `server/.env` regardless of its working directory. Successful startup logs the connected MongoDB host; failures report a sanitized reason without logging the URI or credentials.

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
| GET | `/api/masjid` | Public mosque information, committee members, mission, vision, and background-image metadata |
| GET | `/api/masjid/hero-background` | Display the configured homepage background image |
| PATCH | `/api/masjid/admin/content` | Update About Us, mission/vision, activities/services, committee members, and optional homepage JPG/JPEG/PNG (admin session required; max image size 5 MB) |
| GET | `/api/prayer-times` | Latest prayer schedule |
| GET | `/api/announcements` | Announcements newest first |
| POST | `/api/announcements/admin/login` | Sign in with committee administrator credentials |
| POST | `/api/announcements` | Create and publish an announcement as `multipart/form-data` (admin session required; optional expiry date and PDF/JPG/JPEG attachment up to 5 MB) |
| GET | `/api/announcements/admin/published` | List published announcements, including expired items (admin session required) |
| GET | `/api/announcements/admin/pending` | List pending announcements for review (admin session required) |
| GET | `/api/announcements/admin/:id/attachment` | Download a pending attachment (admin session required) |
| PATCH | `/api/announcements/admin/:id/approve` | Approve a pending announcement (admin session required) |
| PATCH | `/api/announcements/admin/:id` | Edit a published announcement (admin session required; optional attachment replacement/removal) |
| DELETE | `/api/announcements/admin/:id` | Delete a published announcement (admin session required) |
| GET | `/api/announcements/:id/image` | Display a JPEG attachment inline for a published announcement |
| GET | `/api/announcements/:id/attachment` | Download an attachment for an approved announcement |
| GET | `/api/announcements/:id` | Announcement by ID |
| GET | `/api/gallery` | Public, approved gallery photographs |
| POST | `/api/gallery` | Submit a photograph as `multipart/form-data` (`title`, `description`, and `photo`; JPG/JPEG/PNG up to 5 MB; public submissions are rate-limited and require committee approval) |
| GET | `/api/gallery/admin/pending` | List pending photo submissions (admin session required) |
| GET | `/api/gallery/admin/:id/photo` | Preview a pending photograph (admin session required) |
| PATCH | `/api/gallery/admin/:id/approve` | Approve a pending photograph (admin session required) |
| GET | `/api/donation-info` | Public bank transfer details |
| PATCH | `/api/donation-info/admin` | Update public donation and bank details (admin session required) |

The Website Admin page is available at `/admin`. It uses the committee administrator account to update homepage content, committee contacts, mission and vision, and donation/bank details.
| PATCH | `/api/gallery/admin/:id/approved` | Edit a published photo title and description (admin session required) |
| DELETE | `/api/gallery/admin/:id` | Reject and remove a pending photograph (admin session required) |
| DELETE | `/api/gallery/admin/:id/approved` | Delete a published gallery photo (admin session required) |
| GET | `/api/gallery/:id/photo` | View the photo of an approved gallery entry |
| GET | `/api/donation-info` | Donation and bank information |

Only committee administrators can create announcements; new announcements are published immediately after an authenticated admin submits the form. Admin login attempts, password reset requests, and creation requests are rate-limited. Configure `ANNOUNCEMENT_ADMIN_USERNAME`, `ANNOUNCEMENT_ADMIN_PASSWORD` (at least 12 characters; used only to initialize the MongoDB admin credential), `ANNOUNCEMENT_ADMIN_SESSION_SECRET` (a randomly generated secret of at least 32 characters), `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and `EMAILJS_PRIVATE_KEY` in `server/.env`. Password recovery OTP emails are sent through EmailJS Hybrid API mode to `masjidunnoorjummamasjid@gmail.com` using the template's `{{to_email}}` recipient variable; OTP creation, hashing, expiry, verification, and reset authorization remain on the backend. Keep EmailJS credentials private and out of source control. The login issues an eight-hour signed session, and resetting the password revokes existing sessions. Generate a session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Committee administrators can edit and delete published announcements from the Announcement Administration panel. Edits can update the title, category, description, expiry date, and optional attachment.

Administrators may set an optional announcement expiry date. Public announcement feeds, detail pages, and attachment downloads exclude announcements after that date; announcements remain visible through the selected date in Sri Lanka time.

Visitors may submit Gallery photographs with a title and public description. JPG/JPEG/PNG files up to 5 MB are accepted; submissions are rate-limited and stay private until a committee administrator approves them from the Gallery page using the existing administrator login.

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
- Deploy `server` to a Node.js host and configure `MONGO_URI`, `CLIENT_URL`, `PORT`, `NODE_ENV=production`, the `ANNOUNCEMENT_ADMIN_*` variables, `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and `EMAILJS_PRIVATE_KEY` in the host's secret environment settings (for example, Render Environment). Enable Hybrid API mode in EmailJS Account > Security and ensure the service is connected and template `template_xnl31zt` uses `{{to_email}}` as the recipient. Never put EmailJS credentials or OTP verification logic in client-side environment variables or frontend code.
- Configure the frontend host for SPA fallback to `index.html`.
- Add HTTPS and a reverse proxy if serving both applications from one domain.

## Screenshots

Add deployment screenshots here once official photography is approved.

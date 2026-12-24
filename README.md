# Wheels4Rent

Wheels4Rent is a Next.js marketplace prototype for renting bikes, scooters, and cars across Bangladesh. It includes renter, owner, and admin experiences, vehicle discovery, booking checkout, and dashboard views.

## Features

- Browse vehicles and filter by category, city, location, and dates
- View vehicle details, pricing, amenities, owner information, and booked dates
- Request a booking and complete a checkout flow
- Track renter bookings and payments
- Review fleet performance and booking requests as an owner
- Monitor platform revenue, approvals, and payouts in the admin dashboard
- Responsive desktop and mobile layouts
- Interactive map canvas and Leaflet-based map support

## Tech Stack

- Next.js 16 / React 19
- TypeScript
- Tailwind CSS 4
- Base UI
- Recharts
- Leaflet
- Lucide React
- pnpm

## Getting Started

### Prerequisites

- Node.js 20 or newer
- pnpm 10 or newer

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production

```bash
pnpm build
pnpm start
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the Firebase web app configuration from Firebase Console → Project settings → General → Your apps. The Firebase client configuration uses `NEXT_PUBLIC_` variables because it is accessed by browser-side authentication code.

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Restart the development server after changing environment variables. `.env.local` is ignored by Git; do not commit it. Firebase web configuration is used by the client, so access control must be enforced with Firebase Authentication and Security Rules rather than by treating these values as secrets.

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |

## Main Routes

| Route | Purpose |
| --- | --- |
| `/` | Marketplace homepage |
| `/explore` | Search and browse vehicles |
| `/vehicles/[id]` | Vehicle details |
| `/checkout/[id]` | Booking checkout |
| `/dashboard` | Renter dashboard |
| `/bookings` | Renter booking history |
| `/owner` | Owner host dashboard |
| `/admin` | Platform administration |
| `/profile` | Account and workspace selection |
| `/signin` | Sign-in screen |
| `/signup` | Registration screen |

## Project Structure

```text
app/                 Next.js routes and layouts
components/          Shared UI and page-specific components
lib/                 Demo data, formatting, map, search, and utility helpers
public/images/       Vehicle, zone, and brand assets
```

## Demo Data

Vehicles, zones, prices, booking states, owner details, and dashboard records are defined in `lib/data.ts`. The demo uses BDT (৳), the Asia/Dhaka timezone, and a deterministic "today" date of December 24, 2026.

This repository is a frontend prototype. Payment and authentication screens represent the intended product flows and do not currently provide a live SSLCommerz, database, or identity-provider integration.

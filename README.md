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

Create a `.env.local` file if you need to set the public site URL:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`NEXT_PUBLIC_SITE_URL` is optional and defaults to `http://localhost:3000`.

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

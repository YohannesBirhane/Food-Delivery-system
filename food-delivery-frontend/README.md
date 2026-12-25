# CampusBite frontend prototype

This is a standalone HTML, CSS, and vanilla JavaScript prototype. It runs without Go, a database, API server, package manager, or third-party browser libraries.

## Project structure

- `index.html` — main HTML entry point
- `css/` — modular stylesheets organized by the four actors (`#030359` / `#EC7F2D` palette, each file ≤ 200 lines)
  - `student/student.css` — student welcome, vendor cards, menu, cart, checkout, tracking
  - `vendor/vendor.css` — vendor status banner, kitchen menu rows, toggles
  - `rider/rider.css` — rider availability, delivery board cards, route styles
  - `admin/admin.css` — admin overview grid, charts, revenue highlight, role tags
  - `shared/` — `base.css`, `public.css`, `components.css`, `responsive.css`
- `js/` — modular vanilla JavaScript organized by the four actors (each file ≤ 200 lines)
  - `student/student.js` — student views (menu, cart, checkout, order detail)
  - `vendor/vendor.js` — vendor views (overview, menu, orders, earnings)
  - `rider/rider.js` — rider views (overview, delivery board, earnings)
  - `admin/admin.js` — admin views (overview, users, vendors, riders, orders, reports)
  - `shared/` — `data.js`, `core.js`, `layout.js`, `router.js`, `dialogs.js`, `orders.js`, `actions.js`, `helpers.js`, `submit-a.js`, `submit-b.js`, `events.js`
- `public/` — static image assets

## Run locally

From this directory, start any static file server. For example, with Python installed:

```powershell
python -m http.server 4173
```

Open `http://localhost:4173` in a browser. You can also open `index.html` directly, although browser storage behavior for local files varies.

## Demo accounts

Sign in with a phone number and password:

| Role | Phone | Password |
| --- | --- | --- |
| Student | `5550000002` | `student123` |
| Vendor | `5550000003` | `vendor123` |
| Rider | `5550000004` | `rider123` |
| Administrator | `5550000001` | `admin123` |

Student registration is available from the sign-in or landing page. Vendor and rider accounts can be created from the administrator workspace.

## Data and prototype limitations

All accounts, workflows, orders, reviews, and notifications use seeded mock data saved to this browser's `localStorage` under `campusbite-prototype-v1`. Clear that key in browser storage to restore the initial sample data. This is a single-browser demonstration, not a secure account system; passwords are stored locally as demo data.

Payment processing, location services, live messaging, and server/API communication are intentionally not connected. Payment selections are recorded as pending; locations are entered manually.

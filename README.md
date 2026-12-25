# CampusBite — Food Delivery System

CampusBite is a standalone frontend prototype for a campus food ordering and delivery platform. It runs entirely in the browser using HTML, CSS, and vanilla JavaScript—no backend server, database, package manager, or build step is required.

## Color Theme

The UI uses a two-color palette across the application:
- **Dark Navy Blue:** `#030359`
- **Orange:** `#EC7F2D`

## Getting Started

From `food-delivery-frontend/`, start any static file server (for example, with Python):

```powershell
cd food-delivery-frontend
python -m http.server 4173
```

Then open `http://localhost:4173` in your browser.

## Folder Structure

```text
food-delivery-system/
├── README.md                          # Project overview and repository layout
└── food-delivery-frontend/
    ├── index.html                     # Main HTML entry point
    ├── README.md                      # Frontend-specific run guide and notes
    ├── css/                           # Modular stylesheets (each file ≤ 200 lines)
    │   ├── student/
    │   │   └── student.css            # Student welcome, vendor cards, menu, cart, checkout, tracking
    │   ├── vendor/
    │   │   └── vendor.css             # Vendor status banner, menu rows, toggles
    │   ├── rider/
    │   │   └── rider.css              # Rider availability, delivery board cards, route dots
    │   ├── admin/
    │   │   └── admin.css              # Admin overview, charts, revenue card, role tags
    │   └── shared/
    │       ├── base.css               # Theme tokens, reset, typography, buttons, shell, tables
    │       ├── public.css             # Landing page, hero, header, auth pages, forms
    │       ├── components.css         # Profile, notifications, dialogs, toasts, overrides
    │       └── responsive.css         # Responsive media queries
    ├── js/                            # Modular vanilla JS by actor (each file ≤ 200 lines)
    │   ├── student/
    │   │   └── student.js             # Student menu, cart, checkout, and order tracking views
    │   ├── vendor/
    │   │   └── vendor.js              # Vendor dashboard, menu, orders, and earnings views
    │   ├── rider/
    │   │   └── rider.js               # Rider dashboard, delivery board, and earnings views
    │   ├── admin/
    │   │   └── admin.js               # Admin dashboard, users, vendors, riders, orders, reports
    │   └── shared/
    │       ├── data.js                # Seeded mock data
    │       ├── core.js                # State, localStorage, helpers, UI primitives
    │       ├── layout.js              # App shell, public header, landing, and auth views
    │       ├── router.js              # Hash router and main render function
    │       ├── dialogs.js             # Modal dialog builders
    │       ├── orders.js              # Notifications and order status transitions
    │       ├── actions.js             # Click action handlers
    │       ├── helpers.js             # Form, user, and address helpers
    │       ├── submit-a.js            # Auth, checkout, and profile form submissions
    │       ├── submit-b.js            # Vendor, rider, admin, menu, and review submissions
    │       └── events.js              # Event listeners and app startup
    └── public/                        # Static image assets (vendor logos, homepage image)
```

## Demo Accounts

Sign in using a phone number and password:

| Role | Phone | Password |
| --- | --- | --- |
| Student | `5550000002` | `student123` |
| Vendor | `5550000003` | `vendor123` |
| Rider | `5550000004` | `rider123` |
| Administrator | `5550000001` | `admin123` |

## Prototype Notes

All accounts, menus, orders, reviews, and notifications are stored locally in the browser under `localStorage` key `campusbite-prototype-v1`. Clear that key (or use **Reset demo data** on the sign-in page) to restore the initial sample data. Payment processing, live location services, and backend APIs are intentionally not connected in this prototype.

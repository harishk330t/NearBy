<<<<<<< HEAD
# Nearby — Local Service Booking Platform (Bengaluru) 🚀

A modern, full-stack on-demand home and local services discovery platform crafted specifically for Bengaluru, Karnataka.

## 🌐 Tri-Portal Architecture (Simultaneous Operation)

Nearby is partitioned into three dedicated portals running concurrently on isolated ports. Each portal has its own browser storage origin and token namespace so you can operate all roles **simultaneously in side-by-side browser windows without any session interference**:

| Portal | Port & URL | Primary Purpose | Isolated Storage Key |
|--------|-----------|-----------------|----------------------|
| **Customer Portal** | [http://localhost:5173](http://localhost:5173) | Service discovery, interactive Bengaluru Fake Map, provider profiles, booking calendar & reviews | `nearby_customer_token` |
| **Provider Workplace** | [http://localhost:5174](http://localhost:5174) | Incoming bookings management, rate card / services CRUD, Bengaluru map pin placement | `nearby_provider_token` |
| **Admin Console** | [http://localhost:5175](http://localhost:5175) | Platform telemetry KPIs, provider approvals/suspensions, global bookings audit stream | `nearby_admin_token` |
| **Backend API** | [http://localhost:5000](http://localhost:5000) | Express.js REST API connected to local MongoDB Compass (`mongodb://127.0.0.1:27017/nearby`) | Shared REST API |

---

## 🔑 1-Click Demo Accounts

Each portal's login page includes 1-click demo login buttons for instant evaluation:

| Role | Email | Password | Portal to Login |
|------|-------|----------|-----------------|
| **Customer** | `user@nearby.com` | `password123` | [Customer Portal (Port 5173)](http://localhost:5173/login) |
| **Provider** | `provider@nearby.com` | `password123` | [Provider Workplace (Port 5174)](http://localhost:5174/login) |
| **Admin** | `admin@nearby.com` | `password123` | [Admin Console (Port 5175)](http://localhost:5175/login) |

---

## 🗺️ Custom Bengaluru "Fake Map"
- **No External API Keys**: Zero Google Maps or Mapbox setup required.
- **Custom Stylized SVG**: Renders key Bengaluru hubs (*Koramangala, Indiranagar, HSR Layout, Whitefield, Jayanagar, MG Road, Malleshwaram, Electronic City, Hebbal*), major expressways (*Outer Ring Road, Hosur Road, Old Airport Road*), and lakes (*Bellandur, Ulsoor, Agara*).
- **Coordinate-Based Pins**: Pins positioned via percentage coordinates (`fakeX%`, `fakeY%`).
- **Interactive Info Windows**: Clicking any pin opens a popover card with provider ratings, price range, and a direct "Book Now" trigger.
- **Provider Pin-Picker Mode**: Service providers can click anywhere on the map in the [Provider Workplace (Port 5174)](http://localhost:5174) to visually place their pin or pick a Bengaluru locality preset.

---

## 🧪 Simultaneous Testing Walkthrough (Try This!)

Open 3 browser windows or tabs side-by-side:

### Window 1: Customer Portal (`http://localhost:5173`)
1. Click **"Log In"** -> click **"Customer"** (logs in as Harish Kumar).
2. Go to **"Explore Services & Map"**.
3. Select an Electrician or Cleaner in Koramangala or Indiranagar.
4. Click **"Book"**, choose a date and slot, and submit the booking.

### Window 2: Provider Workplace (`http://localhost:5174`)
1. In the second window, open `http://localhost:5174`.
2. Click **"1-Click Demo Provider Login"** (logs in as SparkleClean Koramangala).
3. Check the **"Incoming Bookings"** tab. The booking from Window 1 will be displayed!
4. Click **"Accept Booking"** or **"Mark as Completed"**.
5. Switch to **"Profile & Bengaluru Map Pin"** tab and click anywhere on the Bengaluru map to move your business pin.

### Window 3: Admin Console (`http://localhost:5175`)
1. In the third window, open `http://localhost:5175`.
2. Click **"1-Click Demo Admin Login"** (logs in as Super Administrator).
3. Observe live KPIs updating (Total Users, Providers, Bookings, Gross GMV).
4. View the **"All Bookings"** stream to see the real-time transaction lifecycle.
5. In the **"Providers Directory"**, click **"Suspend"** or **"Approve"** on any partner.

**All 3 portals operate simultaneously without logging each other out!**

---

## 🚀 Running the Project

From the project root:
```bash
# To run backend server
npm run server

# To run customer portal (port 5173)
npm run client

# To run provider portal (port 5174)
npm run provider

# To run admin portal (port 5175)
npm run admin

# To re-seed database with realistic Bengaluru data
npm run seed
```

---

## 🗄️ MongoDB Compass Setup
1. Open **MongoDB Compass**.
2. Connect to `mongodb://127.0.0.1:27017`.
3. Locate the `nearby` database to explore collections:
   - `users`: Customer and provider accounts
   - `providers`: Business profiles with `fakeX` and `fakeY` coordinates
   - `services`: Detailed rate card per provider
   - `bookings`: Active and completed reservations
   - `reviews`: Star ratings and verified comments
=======
# NearBy
>>>>>>> 0ef46cc9721c6ddce1ef143c5b07168015bd1cbb

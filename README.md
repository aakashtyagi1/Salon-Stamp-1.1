# SalonPerks – Smart Digital Loyalty & Rewards Platform

> **A premium, luxury beauty-tech loyalty platform crafted exclusively for ladies’ salons, beauty parlours, and hair studios.**

Every salon gets a unique QR code. Customers scan it with their smartphone camera, register using their name and mobile number, and receive a digital loyalty card. Every verified salon visit adds one stamp. After completing 7 visits, customers automatically unlock a complimentary salon service as a reward (e.g. Free Hair Wash, Hair Spa, Deep Facial, Eyebrow Threading, or Precision Haircut).

---

## 🌟 Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Canvas Confetti, QRCode.react |
| **Backend** | Node.js, Express.js, Mongoose, JWT (jsonwebtoken), bcryptjs, Morgan, Helmet, Express Rate Limit, QRCode Engine |
| **Database** | MongoDB Atlas / Mongoose (with automated zero-config fallback for seamless local testing) |
| **Design** | Luxury Beauty-Tech Aesthetic (Champagne Gold `#D4AF37`, Blush Pink `#DD5970`, Ivory White `#FFFFF4`, Cream `#FAF6ED`, Dark Charcoal `#0D0D10`) |

---

## 💎 Design System & Palette

- **Champagne Gold (`#D4AF37`)**: Signature metallic accents, progress glows, VIP status badges, and 7th-visit reward crowns.
- **Blush Pink (`#DD5970`)**: Warm feminine beauty gradients, interactive hover states, and celebration highlights.
- **Ivory White (`#FFFFF4`) & Cream (`#FAF6ED`)**: Editorial typography and crisp contrast cards.
- **Dark Charcoal (`#0D0D10` / `#141418`)**: Deep velvet backdrop with backdrop-blur glassmorphism.
- **Typography**: Editorial headings in `Playfair Display`, paired with ultra-clean modern UI in `Plus Jakarta Sans`.

---

## 🚀 Key Modules & Capabilities

### 1. High-Converting Landing Page
- **Hero Section**: *"Every Visit Brings You Closer to a Reward."* with subtitle *"Discover a smarter way to reward salon loyalty with digital stamps and exclusive beauty rewards."*
- **Interactive 7-Stamp Card Simulator**: Visitors can click *"Simulate Visit Stamp (1 to 7)"* to watch stamps dynamically light up with golden checkmarks and trigger a confetti celebration on the 7th stamp!
- **Live QR Scanner Demo**: Dynamic QR display pointing to live demo salon `/s/glamour-haven`.
- **Salon Owner Highlights**: Real problems with lost paper punch cards vs. SalonPerks smart digital pass.
- **Beauty Rewards Showcase**: Hair Spa, Radiant Facial, Haircut & Blowdry, Eyebrow Threading, and Gel Manicures.
- **Accordion FAQ & Working Concierge Contact Form**: Direct backend lead submission.

### 2. Salon Owner Dashboard (`/dashboard`)
- **Real-Time Analytics**: Total registered clients, verified visits, active loyalty cards, rewards unlocked, and rewards redeemed.
- **Pending Visit Approval Queue**: Instant one-click **Approve (+1 Stamp)** or **Reject** with custom reasons.
- **Counter Quick Stamp Console**: Receptionist/cashier can type a client's phone number or scan pass token to instantly credit an approved stamp at checkout.
- **Reward Voucher Redemption Console**: Verify and redeem `RW-XXXX-XXXX` codes presented by clients at the counter; automatically initiates a fresh 7-stamp cycle for the client!
- **Customer Directory (`/dashboard/customers`)**: Full client CRM with search, VIP tier toggle, visit history, and lifetime reward statistics.
- **Visits Audit Log (`/dashboard/visits`)**: Filter by All, Pending, Approved, or Rejected.
- **Custom Rewards Studio (`/dashboard/rewards`)**: Add, edit, or delete bespoke salon treats with stamp requirements and dollar value.
- **Printable QR Poster Studio (`/dashboard/qr-poster`)**: High-resolution print-ready acrylic counter display and downloadable PNG.
- **Settings & Service Catalog (`/dashboard/settings`)**: Manage salon branding, address, services menu, and anti-fraud cooldown windows.

### 3. Customer Digital Experience (`/s/:salonSlug` & `/card/:token`)
- **Zero App Download**: Opens natively in Safari, Chrome, or any mobile browser.
- **Quick Registration**: Enter mobile number and name to open digital pass.
- **Visual 7-Slot Loyalty Pass**:
  - Slots 1 to 6: Completed stamps with glowing checkmarks.
  - Slot 7: Golden crown unlock slot.
- **Reward Unlock Celebration**: Confetti animation, celebration banner, and unique redemption voucher code (`RW-GOLD-7788`).
- **Check-In Request**: Clients can click *"Request Stamp for Today's Visit"* with anti-fraud cooldown protection.
- **Visit History**: Transparent log of all completed appointments and dates.

### 4. Superadmin Platform Panel (`/admin`)
- Platform-wide KPIs: Total salons, active studios, total customers, visits issued, redemptions.
- Manage Partner Salons: Search, view customer/visit volume, and toggle active/deactive status.
- Global activity audit feed.

---

## 🔒 Security & Anti-Fraud Architecture

- **Two-Way Stamp Verification**: Clients cannot self-credit stamps; every stamp must be confirmed by salon staff.
- **Configurable Visit Cooldown**: Server-side cooldown (default 4 hours) prevents duplicate check-ins or spam requests on the same day.
- **Isolated Multi-Tenant Data**: Every salon's customer list, visits, and loyalty cards are indexed by `salonId`.
- **JWT & Role-Based Authorization**: Protected endpoints for `salon_owner`, `staff`, and `superadmin`.
- **Bcrypt Password Hashing**: Passwords hashed with 10 salt rounds.
- **One-Time Code Redemption**: Unlocked reward codes can only be redeemed once and automatically expire into a new cycle.

---

## 🗄️ Database Architecture (7 MongoDB Models)

1. **User**: Name, email, hashed password, role (`salon_owner`, `superadmin`, `staff`), salonId.
2. **Salon**: Name, slug, ownerId, contact, address, tagline, description, services array, defaultReward, brandColor, visitCooldownHours, staffSecretPin.
3. **Customer**: Name, phone, salonId, totalVisits, totalRewardsEarned, totalRewardsRedeemed, status (`active`, `vip`).
4. **LoyaltyCard**: CustomerId, salonId, currentStamps (0-7), cycleNumber, status (`active`, `reward_unlocked`, `redeemed`), unlockedReward, cardToken.
5. **Visit**: SalonId, customerId, loyaltyCardId, stampNumber (1-7), serviceName, amountSpent, status (`pending`, `approved`, `rejected`), requestedAt, approvedAt, approvedBy.
6. **Reward**: SalonId, title, description, category, stampsRequired (7), estimatedValue, isActive, isDefault.
7. **Redemption**: SalonId, customerId, loyaltyCardId, rewardId, rewardTitle, redemptionCode (`RW-XXXX`), status (`unlocked`, `redeemed`), redeemedAt, redeemedBy.

---

## 🔑 Demo Accounts (Pre-Seeded)

The application automatically seeds ready-to-test demo accounts on first launch:

### 1. Salon Owner Account
- **Login URL**: `http://localhost:5173/login`
- **Email**: `owner@glamourstudio.com`
- **Password**: `Password123!`
- **Salon**: *Glamour Haven Beauty Lounge* (Slug: `glamour-haven`)
- **Customer QR Scan URL**: `http://localhost:5173/s/glamour-haven`

### 2. Superadmin Account
- **Login URL**: `http://localhost:5173/login`
- **Email**: `admin@salonperks.com`
- **Password**: `Password123!`
- **Panel**: `http://localhost:5173/admin`

### 3. Demo Customers to Test
- **Customer with 7 Stamps & Unlocked Reward**:
  - Name: Sophia Montgomery
  - Mobile: `+15551234567`
  - Redemption Code: `RW-GOLD-7788`
- **Customer with 6 Stamps & Pending 7th Stamp Request**:
  - Name: Zara Patel
  - Mobile: `+15554567890` (Waiting in pending approval queue!)

---

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

```bash
# 1. Clone repository
git clone https://github.com/your-username/salonperks.git
cd "salonperks"

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install
```

### Running Locally

In two terminal windows:

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
# Starts backend on http://localhost:5001
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
# Starts Vite frontend on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## 🌐 Production Deployment Guide

### A. Deploy Frontend to Vercel

1. Push your code to GitHub.
2. Log in to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Import your GitHub repository.
4. Set **Root Directory** to `client` (or leave default root with provided `vercel.json`).
5. Under **Environment Variables**, set:
   - `VITE_API_URL`: Your deployed backend URL (e.g. `https://salonperks-api.onrender.com`)
6. Click **Deploy**. Vercel will build and serve your app globally with instant edge CDN!

### B. Deploy Backend (Render / Railway / Fly.io)

1. Create a **New Web Service** on [Render](https://render.com) or [Railway](https://railway.app).
2. Point root directory to `server`.
3. Set build and start commands:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Configure Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `5001` (or provider's default)
   - `MONGODB_URI`: Your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `JWT_SECRET`: A secure 32+ character random secret string
   - `CLIENT_URL`: Your Vercel frontend URL (e.g. `https://your-salonperks.vercel.app`)
5. Deploy service and copy your public API URL into your Vercel frontend `VITE_API_URL` setting.

### C. Connect MongoDB Atlas

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user and password.
3. Under **Network Access**, add `0.0.0.0/0` (Allow access from anywhere).
4. Click **Connect -> Drivers -> Node.js** and copy your connection string into `MONGODB_URI`.

---

## 📄 License

MIT License. Designed & engineered for ladies' salons, hair studios, and beauty parlours worldwide.

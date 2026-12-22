# RACK & SOLE — Virtual Store

A 3D-feel, horizontally navigated virtual fashion boutique with a full e-commerce flow, 49 JSON-seeded products, SQLite-backed Express API, and an interactive React Three Fiber 3D store mode.

## Folder Structure

```text
.
├── client/                     # React + Vite + TypeScript + Tailwind + R3F
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnnouncementTicker.tsx
│   │   │   ├── BottomNavPill.tsx
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── CheckoutModal.tsx
│   │   │   ├── CompareModal.tsx
│   │   │   ├── FloatingExtras.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── HorizontalWallScene.tsx
│   │   │   ├── ProductModal.tsx
│   │   │   ├── ShopAllOverlay.tsx
│   │   │   ├── ThreeStoreView.tsx
│   │   │   ├── WallProductItem.tsx
│   │   │   └── WishlistDrawer.tsx
│   │   ├── data/
│   │   │   └── products.json   # 49 seed products
│   │   ├── store/
│   │   │   └── useStore.ts     # Zustand + localStorage persistence
│   │   ├── types/
│   │   │   └── product.ts
│   │   ├── utils/
│   │   │   ├── currency.ts     # Live PKR / USD conversion
│   │   │   └── productArt.ts   # Studio product artwork (front, back, fabric)
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
└── server/                     # Node + Express + SQLite (node:sqlite)
    ├── data/
    │   └── products.json       # 49 seed products
    ├── db.js                   # SQLite schema & seeding
    ├── index.js                # REST API (/api/products, reviews, qa, orders)
    └── package.json
```

## Running Locally

### 1. Start the Backend API (Port 4000)

```bash
cd server
npm install
npm start
```

### 2. Start the Frontend (Port 5173)

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production

```bash
cd client
npm run build
```
# Product-card

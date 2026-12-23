# Skywood Interior Solutions — E-Commerce Storefront

A zero-dependency static e-commerce storefront crafted for **Skywood Interior Solutions** (Sector 9, Noida, Uttar Pradesh).

## What's Included
- **Filterable & searchable catalog** (`15` SKUs mapped from Skywood's public IndiaMART, TradeIndia, Justdial, and Yellopages listings across Corner Units, Pantry & Tall, Drawers & Baskets, Shutters & Surfaces, Hardware & Locks, and Wardrobe Systems)
- **Product Quick-View Modal** with cabinet size/variant pricing, finish selector, specs table, quantity stepper, and direct WhatsApp inquiry link
- **Shopping Cart Drawer (`localStorage`-persisted)** with pickup/delivery selection, optional 18% GST B2B preview toggle, and live subtotal calculations
- **Demo Checkout / Order Request Flow** generating an order ID, copyable summary, and one-click WhatsApp order handoff
- **Interactive Modular Kitchen Cost Estimator** anchored to ₹1,200/sq ft onwards
- **Verified Directory Trust & Showroom Section** citing Justdial (4.4/5, 75+ ratings) and Magicpin (4.2/5)

## Run Locally
You can open `index.html` directly in any browser (no build step or server required), or serve it over HTTP:

```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080`.

## Before Going Live — Details to Confirm
1. **Live Google Business Profile:** Live Google Maps browsing was unavailable during build, so details were gathered from Justdial, TradeIndia, IndiaMART, Sulekha, Yellopages, and Magicpin. Confirm exact Google reviews, photos, and Sunday hours.
2. **Primary Address:** Primary storefront is shown as `I-22, Sector 9, Noida 201301`; TradeIndia also lists `Plot No. H-12, Sector 9`. Confirm which gate to use for showroom pickup/couriers.
3. **Phone & WhatsApp Number:** Confirm `+91 88005 60052` is active on WhatsApp (edit `BUSINESS` in `data/products.js` and links in `index.html`).
4. **Pricing & Stock:** Edit `PRODUCTS` in `data/products.js` to replace indicative/estimate rates with your exact live retail/MRP prices and GST HSN codes.
5. **Real Payments & Hosting:** Connect **Razorpay** (recommended for India UPI/Cards/NetBanking) or **Stripe** for live online payments, and deploy this folder to **Cloudflare Pages**, **Netlify**, or **Vercel**.

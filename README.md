# Rich Anthony Photography

Production-ready Next.js site for portfolio, booking, and print checkout.

## Environment Variables

Create a `.env.local` file in the project root:

```bash
# Public cloud name for client-side Cloudinary image loading
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name

# Server-side Cloudinary Admin API credentials (for folder fetch)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLOUDINARY_GALLERY_FOLDER=portfolio
GALLERY_REVALIDATE_SECONDS=300

# Stripe
STRIPE_SECRET_KEY=sk_live_or_test_key
BOOKING_DEPOSIT_CENTS=25000
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Email via Resend
RESEND_API_KEY=re_xxx
BOOKING_NOTIFY_EMAIL=photographer@example.com
BOOKING_FROM_EMAIL=Studio <bookings@yourdomain.com>
```

## Cloudinary Gallery Setup

Upload images to the folder in `CLOUDINARY_GALLERY_FOLDER` (default: `portfolio`).

Optional organization approaches:
- Use subfolders like `portfolio/nature/...` and `portfolio/sports/...`.
- Or apply Cloudinary tags and the first tag becomes the category.

The gallery will auto-populate from Cloudinary with no code changes. Images are rendered with:
- Cloudinary auto format/quality
- Enforced 3:2 ratio (`c_fill,ar_3:2,g_auto`)
- Lazy loading via `next/image`
- Responsive widths via `sizes`

## Stripe Flows

- Booking form posts to `POST /api/booking-inquiry`
- Server creates Stripe Checkout session for the deposit and returns checkout URL
- Client redirects immediately to Stripe
- Print purchase uses server action `createPrintCheckout` and redirects to Stripe

If a print size has a `stripePriceId`, that price is used. Otherwise dynamic Stripe `price_data` is used.

## Email Notifications

`POST /api/booking-inquiry` sends a booking email to `BOOKING_NOTIFY_EMAIL` with:
- name
- email
- service type
- date
- message

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

# Fixora frontend & developer portfolio

This repository contains the Fixora home-appliance repair service application
and a separate personal portfolio at **`/portfolio`**. The portfolio is a
client-side React page and does not require the Fixora API.

## Requirements

- Node.js 20.19 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite and visit `/portfolio` to view the portfolio.
The Fixora application remains available at its existing routes. Its API
requests use the development proxy configured in `vite.config.ts`; run the
backend separately when working on API-backed features.

## Advance payments and quotations

The React app and ASP.NET API are separate local folders. The implementation is
in the `FIXORA_Backend_FullAPI` solution. Payment methods are Khalti, eSewa, bank
transfer, and cash. The browser never stores gateway secrets or confirms its own
payment.

`POST /api/Payments/booking/visit` accepts the booking fields plus `Method` and
requires an `Idempotency-Key`. The server reads the category fee and creates an
unconfirmed booking/payment. Khalti uses hosted checkout; eSewa uses signed form
fields; bank transfer waits for an admin to match a submitted reference; cash
waits for the assigned technician to record collection. Failed digital or bank
attempts can be retried. The legacy `POST /api/Booking` route now returns
`409 Conflict` so new bookings cannot bypass advance payment.

Gateway returns are verified server-to-server through
`POST /api/Payments/{paymentId}/verify`. The API compares provider reference,
order, final status, and exact amount with the stored attempt before confirming
the booking. Bank transfers are reviewed at `/admin/payments`; cash collection
is recorded from the assigned technician's job detail. SQL constraints enforce
unique idempotency/provider references and no more than one successful payment
per booking purpose.

Technicians submit labor and spare-parts amounts to
`POST /api/Booking/{bookingId}/quotation`. The server calculates the total,
credits the visit fee once, and derives the remaining balance. Customer approval
uses `POST /api/Booking/{bookingId}/quotation/approve`; completion is rejected
until the quote is approved and the balance is verified/collected.

Configure the backend using .NET user-secrets or environment variables. Sandbox
URLs are in `FIXORA.API/appsettings.example.json`. Required secrets/configuration
include `Khalti:SecretKey`, `Esewa:ProductCode`, `Esewa:SecretKey`, and the
receiving account fields under `BankTransfer`. Use test credentials only. Never
put these values in frontend `VITE_*` variables. With the API project selected,
apply the schema migration after configuring the development database:

```sh
dotnet ef database update --project Fix.Shared.Infrastructure --startup-project FIXORA.API
```

Keep `VITE_API_BASE_URL=/api` and point `VITE_DEV_API_TARGET` at the local API.
Switch gateway URLs and credentials to production only in backend configuration.

## Check and build

```sh
npm run lint
npm run typecheck
npm run build
```

The production-ready static files are written to `dist/`. To preview that build
locally, run `npm run preview`.

## Publish the portfolio

The portfolio can be hosted as a Vite static site on Vercel or another static
hosting provider:

1. Connect this repository to the hosting provider.
2. Set the build command to `npm run build` and the output directory to `dist`.
3. Deploy, then open `<your-domain>/portfolio`.

The portfolio itself has no required environment variables. The rest of the
Fixora application uses an API, so its login and service features require the
corresponding backend and production API configuration; deploying this frontend
does not deploy or configure that backend.

## Personalize the portfolio

Edit `src/pages/portfolio/PortfolioPage.tsx` to replace **Your Name**, add
verified GitHub/LinkedIn URLs and an email address, update the project status,
and add only features that have actually been implemented. Keep the proposed
Fixora capabilities clearly labeled until they are complete. Edit
`src/pages/portfolio/portfolio.css` to adjust the visual design.

The contact section is intentionally informational: it does not claim to send
messages. Add a verified contact address or configure a real mail service
before presenting a working contact form.

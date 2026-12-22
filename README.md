# Community Feed Platform

A full-stack community platform where users can create accounts, publish and interact with posts, chat in real time, and pay for upgrades.

## Features

- Authentication with JWT and bcrypt password hashing, rate limiting, and security middleware (Helmet, CORS, Zod validation)
- Posts with Markdown rendering and syntax highlighting, image uploads, and user feeds
- Real-time messaging / updates via Socket.IO
- Payment integration with Razorpay and Stripe
- Automated test suite covering registration, OTP, gating, security, and end-to-end deployed flows

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js, React, Tailwind CSS, Axios |
| Backend | Node.js, Express, Socket.IO, JWT, Nodemailer, Multer |
| Database | MongoDB (Mongoose) |
| Payments | Razorpay, Stripe |
| Testing | Node test runner, `mongodb-memory-server`, Playwright-style E2E scripts |

## Getting started

```bash
cd client
npm install
npm run dev
```

Run the test suite with:

```bash
cd client
npm test
```

> Environment variables for MongoDB, JWT, mail, and payment keys must be configured before running locally.

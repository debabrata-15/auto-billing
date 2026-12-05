# College Fee Billing System

A small web app for generating and tracking college fee invoices, with a visual dashboard showing billed vs. collected revenue.

> **Beginner-level project.** Built as a college project to learn full-stack basics: a React UI, server-side logic, and a SQL database working together. It has no login system, no real payment gateway, and is meant for learning and demos, not production use.

## Features

- **Dashboard:** KPI cards (Total Billed, Collected, Outstanding, Invoice counts), a monthly billed-vs-collected chart, and an invoice status breakdown
- **Invoices:** pick a student, add multiple fee items, apply a discount, see a live total, and save
- **Payments:** record full or partial payments; invoice status updates automatically
- **Printable invoice/receipt** view
- **Manage students (customers) and fee items** (add, edit, delete)

## Tech Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · SQLite via `better-sqlite3` · Recharts

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000. The database file is created automatically at `data/billing.db` on first run.

## Why the "Load Sample Demo Data" button exists

A fresh install has an empty database, so the dashboard shows zeros and blank charts. That makes the project hard to demonstrate and hard to test. The button fills the database with realistic sample students, fee items, invoices (draft, sent, paid, overdue) and payments across several months, so the KPIs and charts work straight away.

It is **safe to click**: it only inserts data if the database has no customers yet, and otherwise does nothing. To start over, stop the server and delete `data/billing.db`.

## How the billing math works

- Totals are always calculated **on the server**; the browser's live preview is only a convenience.
- Each invoice line stores a **snapshot** of the item name, price and tax rate, so later catalog changes never alter past invoices.
- `grand_total = subtotal − discount + tax` (the discount is spread across lines before tax is applied).

## Limitations

- No authentication or user roles
- Simulated payments only (no real gateway)
- Single-user, local SQLite database

Intern ID: CITS9120
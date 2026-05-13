# Inventory Reservation System

This is a robust full-stack Next.js inventory reservation system built as a take-home assignment.

## Tech Stack
- Next.js (App Router)
- TypeScript
- Prisma ORM + PostgreSQL
- Tailwind CSS
- shadcn/ui

## Setup Instructions

1. **Environment Variables**
   Create a `.env` file from the provided `.env.example` and set your connected PostgreSQL Database URL.
   ```bash
   cp .env.example .env
   # Edit .env and supply DATABASE_URL="postgresql://user:password@localhost:5432/db"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Migrate Database**
   ```bash
   npx prisma db push
   ```

4. **Seed the Database**
   ```bash
   npm run prisma seed
   ```

5. **Start**
   ```bash
   npm run dev
   ```

## Concurrency Handling
Uses Prisma Transactions to avoid overselling. The API safely increments reserved stock if it calculates there is available stock inside the transaction block.

## Reservation Expiry
Implements "Lazy Expiration Cleanup" to routinely verify reservations past their expiry time. Whenever an API endpoint executes, it also runs an asynchronous clean-up step releasing expired PENDING reservations automatically.

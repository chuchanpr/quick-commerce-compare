# Quick Compare Bengaluru

Local-first web app for comparing product prices across Bengaluru quick-commerce platforms such as Zepto, Blinkit, Instamart, Amazon India, and experimental adapters for additional platforms.

## What is included

- Next.js + TypeScript web app with a styled comparison dashboard
- Search comparison and cart comparison API routes
- Platform registry with stable vs experimental adapter labeling
- File-based cache and refresh-job persistence for local use
- Scraper adapter interfaces designed for Playwright-backed implementations
- Scheduler foundation for periodic refreshes
- Backend and shared types shaped for a future Expo mobile client

## Project structure

- `app/`: Next.js app router pages and API routes
- `components/`: UI sections for dashboard, comparison table, jobs, and search input
- `lib/types.ts`: Shared domain types for search, cart, jobs, and platforms
- `lib/scraping/`: Scraper interfaces and adapter registry scaffolding
- `scripts/`: Manual and scheduled refresh entry points

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Start the web app:

   ```powershell
   npm run dev
   ```

3. In a separate terminal, optionally run the refresh loop:

   ```powershell
   npm run scrape:watch
   ```

## Next implementation steps

- Replace placeholder adapters with Playwright flows per platform
- Add encrypted local credential/session vault for mixed manual + stored logins
- Move from file storage to PostgreSQL while preserving shared service interfaces
- Add saved shopping lists and alert rules on top of the existing job model

# Repository Guidelines

## Project Structure & Module Organization
`app/` contains the Next.js App Router entrypoints and API routes under `app/api/*`. `components/` holds client-facing UI modules such as search, cart, comparison, and jobs panels. Shared business logic lives in `lib/`, with service code in `lib/services/`, scraper scaffolding in `lib/scraping/`, and shared types in `lib/types.ts`. Local persisted data is stored in `data/*.json`. Use `scripts/` for one-off or scheduled scraping entrypoints, `tests/` for unit and API tests, and `e2e/` for browser smoke coverage.

## Build, Test, and Development Commands
Use `npm run dev` to start the local app. Use `npm run build` to create a production build and run Next.js type/lint checks, then `npm run start` to serve it. Use `npm run scrape:once` for a single scrape pass and `npm run scrape:watch` for the scheduler loop.

There is no dedicated npm test script yet. Run unit tests with `npx tsx --test tests/*.test.ts`. Run the browser smoke test with `npm run build` followed by `npx tsx --test e2e/smoke.spec.ts`.

## Coding Style & Naming Conventions
This repo uses strict TypeScript, React 19, and the `@/*` import alias from `tsconfig.json`. Follow the existing style: 2-space indentation, semicolons, double quotes, and named exports for shared components and helpers. Use kebab-case for component file names such as `comparison-table.tsx`, and keep route handlers in `route.ts`. Prefer small domain-focused modules over large mixed-purpose files.

## Testing Guidelines
Write tests alongside the existing suites in `tests/` and `e2e/`. Name unit tests `*.test.ts`. Cover API behavior, comparison logic, and persistence edge cases when changing `app/api/*` or `lib/services/*`. Keep smoke coverage focused on core user flows: search, cart comparison, and job CRUD.

## Commit & Pull Request Guidelines
Recent history follows short Conventional Commit prefixes such as `feat:` and `chore:`. Keep commit subjects imperative and scoped to one change, for example `feat: add cart total breakdown`. PRs should include a concise summary, affected routes or modules, linked issues when applicable, and screenshots for UI changes. Call out any `data/*.json` seed or cache changes explicitly.

## Security & Configuration Tips
Treat `data/*.json` as local development state, not durable storage. Avoid committing secrets, session material, or platform credentials. When adding scraping logic, keep credentials and browser state out of the repository and document required environment setup in `README.md` or `docs/`.

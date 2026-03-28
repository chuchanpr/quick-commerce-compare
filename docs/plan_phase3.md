# Phase 3 Plan

## Status

- Phase: 3
- State: Planned
- Implementation status: Not started
- Approval required before execution: Yes

## Confirmed Decisions

- Result model: Both grouped comparison rows and per-platform raw-results view
- Results per platform: Top 5 by default, with user-selectable controls
- Rich result details: Include all available details in Phase 3
- Matching policy: Exact same size or variant only in the main comparison, with raw extras shown separately
- Design direction: Strong Zepto-mobile-inspired layout and interaction patterns, but not a literal clone
- Scope: Include all previously pending Phase 3 items
- Commit strategy: One commit per meaningful feature or fix
- GitHub strategy: Initialize git locally in this shell and defer remote creation until `gh` is available here

## Goals

1. Fix and harden the current product search, cart comparison, and refresh-job flows.
2. Expand search results so users can inspect more product matches from each platform.
3. Improve result quality and transparency with images, links, discounts, and fee details.
4. Add cart fee-breakdown scaffolding and a better cart summary experience.
5. Redesign the UI with a strong Zepto-mobile-inspired feel, while keeping it original.
6. Add positive and negative automated coverage plus E2E coverage.
7. Initialize local git and begin committing each meaningful change.

## Features and Fixes In Scope

### Search and Results

- Show top 5 results per platform by default.
- Add a user control to change result depth per platform.
- Keep the main comparison table strict: only exact size or variant matches appear there.
- Add a raw-results panel per platform to show additional matches that were not merged into the main comparison.
- Display richer product details where available:
  - image
  - product link
  - brand
  - size or variant
  - listed price
  - sale price
  - discount amount and percent
  - delivery fee
  - handling or platform fee scaffold
  - ETA
  - stock status

### Cart

- Keep add-to-cart from search results.
- Add fee breakdown support in cart totals.
- Scaffold add and remove fee components in the UI and mock domain layer.
- Make cart totals clearer with subtotal, fees, discounts, and total grouped explicitly.

### Refresh Jobs

- Keep add, edit, remove flows.
- Improve UX feedback for success, error, and in-flight states.
- Ensure browser-level interactions are stable and visible.

### Design

- Shift the app toward a stronger Zepto-mobile-inspired interface:
  - mobile-first search and product browsing
  - tighter commerce layout
  - stronger visual emphasis on price, savings, and action buttons
  - card stacks and compact product rows
  - sticky action treatment where useful
- Avoid a literal copy of Zepto branding, assets, or exact trade dress.

### Testing

- Add positive and negative test cases for search, cart, jobs, and fee breakdowns.
- Add E2E tests for the main user journeys.
- Keep manual smoke testing for button flows during implementation.

### Git

- Initialize git locally.
- Create a first local commit.
- Commit each meaningful feature or fix as Phase 3 progresses.
- Defer GitHub remote creation and push until `gh` is available in this shell.

## Implementation Approach

### Track 1: Data and Domain Model

- Extend shared types to support:
  - multiple raw results per platform
  - richer offer metadata
  - exact-match grouping plus raw unmatched results
  - fee breakdown structures in cart totals
- Update mock-data generation and comparison services so they return:
  - grouped exact matches for the main comparison
  - per-platform raw result lists
  - richer fields for display

### Track 2: Search Experience

- Redesign search result rendering into two layers:
  - main comparison view for exact matches only
  - raw per-platform browsing view for all fetched results
- Add result-depth controls with a sensible default of 5.
- Preserve add-to-cart from either the grouped or raw views.

### Track 3: Cart and Fees

- Extend cart totals to include fee components.
- Render expandable or clearly separated fee rows.
- Scaffold fee edits in mock data so the UI is ready before real scraping data arrives.

### Track 4: Jobs and UX Hardening

- Add visible status feedback for create, save, and remove job actions.
- Add similar feedback for product compare, add-to-cart, and cart compare.
- Remove ambiguity around success and failure states.

### Track 5: Zepto-Inspired Redesign

- Rework the shell and layout for mobile-first flow.
- Introduce stronger commerce hierarchy and denser result cards.
- Keep components reusable so the desktop layout is an adaptation of the mobile-first design.

### Track 6: Tests and E2E

- Add unit and integration coverage around transformed search/cart/job data.
- Add E2E flows covering:
  - compare product
  - inspect multiple results
  - add to cart from results
  - compare cart
  - create, edit, remove refresh jobs
  - fee breakdown visibility
  - negative cases like empty inputs and invalid payloads

### Track 7: Git Workflow

- Initialize git before the first implementation change in Phase 3.
- Commit per meaningful feature or fix.
- Keep docs, tests, and feature work grouped into coherent commits.

## File Map

### New files likely to add

- `docs/plan_phase3.md`
- `tests/` directory for unit or integration coverage
- `e2e/` directory for browser tests
- Additional UI components for raw platform results and fee breakdowns
- Possible utility files for product matching and pricing breakdown formatting

### Existing files likely to change

- `app/page.tsx`
- `app/globals.css`
- `app/api/search/route.ts`
- `app/api/cart/route.ts`
- `app/api/jobs/route.ts`
- `components/dashboard-client.tsx`
- `components/search-panel.tsx`
- `components/comparison-table.tsx`
- `components/cart-builder.tsx`
- `components/cart-summary.tsx`
- `components/jobs-panel.tsx`
- `components/platform-strip.tsx`
- `lib/types.ts`
- `lib/mock-data.ts`
- `lib/services/comparison-service.ts`
- `lib/services/job-service.ts`
- `package.json`
- `README.md`

## Change Map by Area

### Search and matching

- `lib/types.ts`: add raw-result and enriched-offer types
- `lib/mock-data.ts`: return grouped exact matches plus raw results per platform
- `lib/services/comparison-service.ts`: orchestrate new result shape
- `app/api/search/route.ts`: return enriched response shape
- `components/comparison-table.tsx`: render exact-match comparison
- New component(s): render per-platform raw results and result depth controls

### Cart and fee breakdown

- `lib/types.ts`: add fee breakdown types
- `lib/mock-data.ts`: generate fee items
- `app/api/cart/route.ts`: preserve enriched totals shape
- `components/cart-summary.tsx`: render fee breakdown and scaffolding controls
- `components/cart-builder.tsx`: keep cart editing stable and mobile-friendly

### Jobs and feedback

- `components/jobs-panel.tsx`: add clearer save/remove/create feedback
- `app/api/jobs/route.ts`: keep validation explicit
- `lib/services/job-service.ts`: maintain stable CRUD behavior
- `components/dashboard-client.tsx`: centralize toasts or status banners

### Design

- `app/page.tsx`
- `app/globals.css`
- `components/*` relevant UI files

### Tests

- `tests/*`
- `e2e/*`
- `package.json` for scripts

## Open Questions and Answers

- Should Phase 3 show all platform results? Answer: Yes, through both grouped comparison and raw platform views.
- How many results per platform? Answer: Top 5 by default, user-selectable.
- How should matching work? Answer: Exact size or variant only in the main comparison.
- How much detail should search results expose? Answer: All available details in this phase.
- How far should the redesign go? Answer: Strong inspiration, but not a clone.
- Should prior pending work be pulled into Phase 3? Answer: Yes.
- How granular should commits be? Answer: One commit per meaningful feature or fix.
- What about GitHub? Answer: Do local git now, remote later when `gh` is available in this shell.

## Phases Inside Phase 3

### Phase 3.1

- Initialize git locally
- Add first local commit for planning and baseline state
- Expand types and data shape for grouped plus raw results and fee breakdowns

### Phase 3.2

- Implement richer search results and result-depth controls
- Implement raw per-platform results view
- Keep add-to-cart working from all result surfaces

### Phase 3.3

- Implement fee breakdown UI scaffolding in cart totals
- Improve action feedback for search, cart, and jobs

### Phase 3.4

- Apply Zepto-inspired mobile-first redesign across the app

### Phase 3.5

- Add positive and negative automated tests
- Add E2E coverage
- Run full verification

### Phase 3.6

- Prepare remote publish step once `gh` is available in this shell

## Progress Tracker

- Planning: Completed
- Approval to implement: Pending
- Git init: Not started
- Search expansion: Not started
- Fee breakdown: Not started
- UI redesign: Not started
- Automated tests: Not started
- E2E tests: Not started
- GitHub remote creation: Blocked on `gh` availability in this shell

## Next Phase After Phase 3

Potential Phase 4 focus:
- replace dynamic mock data with real Playwright platform adapters
- persistent saved shopping lists and alerts
- session management for login-backed platforms
- move toward a mobile companion app using shared backend contracts
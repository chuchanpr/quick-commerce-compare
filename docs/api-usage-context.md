# API Usage Context

## Goal

This document captures the current API strategy for the quick-commerce comparison app so we can decide where to use official APIs, third-party APIs, and browser automation.

## Internal APIs the app should expose

These are the stable APIs our own app should keep regardless of provider strategy.

- `GET /api/search?q=&postalCode=`: compare one product across platforms
- `POST /api/cart`: compare totals for a submitted cart
- `GET /api/platforms`: list supported platforms and adapter health
- `GET /api/jobs`: list refresh jobs
- `POST /api/jobs`: create a refresh job
- `PATCH /api/jobs`: edit a refresh job
- `DELETE /api/jobs`: remove a refresh job
- Future: `POST /api/platform-connections` for saved sessions and credentials
- Future: `GET /api/health/platforms` for stale and blocked adapter visibility

## External API options by platform

### Amazon India

Status:
- Official API path exists

Relevant APIs:
- Product Advertising API 5.0
- Amazon Creators API migration path

How to get access:
- Join Amazon Associates
- Get accepted into the affiliate program
- Request API credentials

Cost and limits:
- API access is effectively free after acceptance
- Initial Product Advertising API rate is 1 request per second and 8,640 requests per day
- Access and scale are tied to affiliate-program rules and account standing

Pros:
- Official and documented
- Structured product and offer data
- More reliable than scraping

Cons:
- Affiliate constraints
- Rate limits
- Product Advertising API is being deprecated in favor of Creators API
- Terms may not fit a neutral comparison product well

Notes:
- Amazon pricing and availability terms are restrictive. We should verify that our exact use in a cross-platform comparison app is compliant before relying on it heavily.

### Zepto

Status:
- No public official consumer catalog or price API found from official public sources checked so far

Practical options:
- Browser automation and scraping
- Third-party unified quick-commerce API vendor
- Reverse-engineered private endpoints, which is higher risk and should be avoided unless explicitly accepted

Pros:
- Strong Bengaluru relevance

Cons:
- No clear official API path
- Ongoing maintenance if scraped

### Blinkit

Status:
- No public official consumer catalog or price API found from official public sources checked so far

Practical options:
- Browser automation and scraping
- Third-party unified quick-commerce API vendor

### Swiggy Instamart

Status:
- No public official consumer catalog or price API found from official public sources checked so far

Practical options:
- Browser automation and scraping
- Third-party unified quick-commerce API vendor

### BigBasket / BB Now

Status:
- No public official consumer catalog or price API found from official public sources checked so far

Practical options:
- Browser automation and scraping
- Third-party unified quick-commerce API vendor

### JioMart
nStatus:
- No public official consumer catalog or price API found from official public sources checked so far

Practical options:
- Browser automation and scraping
- Third-party unified quick-commerce API vendor

### Flipkart Minutes

Status:
- Flipkart has public affiliate and seller APIs, but that is not the same as a public Minutes consumer comparison API

Practical options:
- Browser automation and scraping
- Third-party unified quick-commerce API vendor

## Third-party unified quick-commerce APIs

Example vendor found during research:
- QuickCommerce API

What it appears to offer:
- Single API covering multiple quick-commerce platforms
- Search, pricing, inventory, and ETA style data
- Credit-based usage model

What still needs verification before adoption:
- Exact pricing table
- Rate limits
- Coverage quality by platform and city
- Data freshness guarantees
- Compliance posture and source of truth

Pros:
- Faster to integrate than building and maintaining every scraper ourselves
- One adapter instead of many
- Can be used as fallback when scrapers fail

Cons:
- Vendor lock-in
- Unknown long-term unit economics until pricing is confirmed
- Compliance and data-provenance risk if the vendor relies on unofficial methods
- Harder to debug when data quality drops

## Recommended approach for this app

For the current private-use Bengaluru app, the best path is a hybrid model.

### Recommended now

- Keep our internal app APIs stable and provider-agnostic
- Use browser automation and scraping for Zepto, Blinkit, Instamart, BB Now, and similar platforms
- Evaluate Amazon official API only if the terms fit the comparison use case
- Optionally integrate a third-party quick-commerce API later as a fallback provider behind the same adapter interface

### Why this is the best fit

- Most target platforms do not appear to expose public official APIs for consumer pricing
- Browser automation remains the most realistic way to cover Bengaluru quick-commerce right now
- A common adapter layer lets us migrate individual platforms to APIs later without changing the UI or our app contracts

## Adapter design guidance

Each provider adapter should aim to implement the same contract.

- `searchProducts(query, location)`
- `getOffers(canonicalProduct, location)`
- `estimateCart(lines, location)`
- `getAvailability(product, location)`
- Future: `connectSession()` for login-backed flows

The provider behind the adapter can be:
- official API
- third-party API
- browser automation

## Cost comparison summary

### Official APIs

Best for:
- Stability
- Compliance, where terms allow our use case

Tradeoffs:
- Limited platform coverage
- Often gated by affiliate or partner programs

### Third-party API vendors

Best for:
- Speed of integration
- Lower maintenance burden

Tradeoffs:
- Paid usage
- Vendor dependency
- Data quality and compliance must be validated carefully

### Browser automation

Best for:
- Broadest platform coverage
- Private-use flexibility

Tradeoffs:
- Highest maintenance
- Slower
- More anti-bot friction

## Working conclusion

We should not shift fully to API-only right now.

Instead:
- keep the app API-first internally
- remain provider-agnostic
- start with scraping and automation for the quick-commerce apps that matter in Bengaluru
- add official or third-party APIs per platform only when the fit is clear

## Sources used for the current context

- Amazon Product Advertising API documentation
- Amazon Associates / Creators API public documentation
- Flipkart affiliate and seller API docs
- Public official platform sites for Blinkit, Swiggy Instamart, and others
- Public vendor pages from QuickCommerce API

# spectest Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-16

## Active Technologies
- TypeScript 5.x, React 18.x, Node.js 20.x (tooling) + Vite, React Router, Dexie (IndexedDB), date-fns, Testing Library, Playwright; optional Tailwind CSS for calm UI (001-subscription-guardian)
- IndexedDB via Dexie for subscriptions, reminders, charge history, and checklist state; localStorage for lightweight user prefs (theme, time-window defaults) (001-subscription-guardian)

- TypeScript 5.x on Node.js 20.x LTS + js-yaml (YAML parsing), Zod (schema validation), Express (server generation), Commander.js (CLI generation), Jest (testing) (001-api-contract-generator)

## Project Structure

```text
src/
tests/
```

## Commands

npm test; npm run lint

## Code Style

TypeScript 5.x on Node.js 20.x LTS: Follow standard conventions

## Recent Changes
- 001-subscription-guardian: Added TypeScript 5.x, React 18.x, Node.js 20.x (tooling) + Vite, React Router, Dexie (IndexedDB), date-fns, Testing Library, Playwright; optional Tailwind CSS for calm UI

- 001-api-contract-generator: Added TypeScript 5.x on Node.js 20.x LTS + js-yaml (YAML parsing), Zod (schema validation), Express (server generation), Commander.js (CLI generation), Jest (testing)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->

# Subscription Guardian

A calm, mobile-friendly PWA for tracking subscriptions and trial periods without bank connections. Manages upcoming charges, trial alerts, and cancellation checklists locally using IndexedDB.

## Features

- **Home Dashboard**: View upcoming charges grouped by "Next 7 Days" and "This Month" with monthly totals
- **Trial Alerts**: Get notified when trials are ending soon
- **Subscription Management**: Add, edit, and cancel subscriptions with reminders
- **Charge History**: Track payment history for each subscription
- **Cancellation Checklist**: Create and manage steps for canceling subscriptions
- **Search & Filter**: Find subscriptions by name, status, or category
- **Offline-First**: All data stored locally in IndexedDB

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- npm 10.x or higher

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Testing

### Unit & Component Tests

```bash
npm test
```

### E2E Tests

```bash
npm run test:e2e
```

## Project Structure

```
src/
├── components/      # UI components (home, subscriptions, common)
├── pages/          # Route pages (HomePage, SubscriptionsPage, etc.)
├── state/          # State hooks and data management
├── storage/        # IndexedDB schema and repositories
├── services/       # Business logic (grouping, reminders, notifications)
├── hooks/          # Reusable hooks
├── utils/          # Utilities (dates, validation)
├── sw/             # Service worker registration
└── models/         # TypeScript types

tests/
├── unit/           # Pure function tests
├── component/      # Component tests with Testing Library
└── e2e/            # Playwright end-to-end tests
```

## Tech Stack

- **React 18** + **TypeScript 5** + **Vite**
- **React Router** for navigation
- **Dexie** for IndexedDB management
- **date-fns** for date utilities
- **Tailwind CSS** for styling
- **Vitest** + **Testing Library** for unit/component tests
- **Playwright** for E2E tests

## Documentation

See [specs/001-subscription-guardian/](specs/001-subscription-guardian/) for detailed specifications:

- [spec.md](specs/001-subscription-guardian/spec.md) - Feature specification
- [plan.md](specs/001-subscription-guardian/plan.md) - Implementation plan
- [tasks.md](specs/001-subscription-guardian/tasks.md) - Task breakdown
- [quickstart.md](specs/001-subscription-guardian/quickstart.md) - Setup guide

## License

MIT


      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

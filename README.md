# Perspectiv Printer Management

A production-ready enterprise printer fleet management platform built for Canon India. Monitor printer health, predict maintenance needs, track consumables, and optimize usage across your entire fleet.

## Prerequisites

Before you begin, ensure you have installed:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd canon
```

2. Install dependencies
```bash
npm install
```

## Running Locally

### Development Mode

Start the development server with hot module replacement:

```bash
npm run dev
```

The application will be available at `http://localhost:5173/` (or the next available port).

### Production Build

Build the optimized production bundle:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Linting

Run ESLint to check code quality:

```bash
npm run lint
```

## Project Structure

```
canon/
├── public/              # Static assets
│   └── Perspectiv_Logo_*.svg
├── src/
│   ├── components/      # UI components
│   │   └── ui/         # shadcn/ui components
│   ├── data/           # Data layer
│   │   ├── api/        # API abstraction layer
│   │   └── mock/       # Mock data generators
│   ├── pages/          # Page components
│   ├── lib/            # Utility functions
│   └── main.tsx        # Application entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Key Features

### Mock Data Generation
- Deterministic data generation using seeded random
- Realistic cause-effect relationships (usage → temperature → jam rate)
- 150 printers × 30 days × 4 data points = 18,000 telemetry points
- Optimized for fast loading and smooth performance

### Design System
- Linear-inspired dark theme (#101012 background, #8b5cf6 purple accent)
- Custom scrollbar matching dark theme
- Consistent spacing and typography
- Status colors only used for status indicators

### Data Architecture
- API abstraction layer for backend swappability
- All UI components access data through `/data/api/*.api.ts`
- Never import mock data directly in UI components
- Ready for real backend integration

## India-Specific Configuration

The demo includes India-specific data:
- **Regions**: North India, South India, West India
- **Cities**: Delhi, Mumbai, Bangalore, Hyderabad, Chennai, etc.
- **Currency**: All costs displayed in Rupees (₹)
- **Time zones**: Indian Standard Time (IST)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## Development Guidelines

See `CLAUDE.md` for detailed development guidelines and project execution rules.

## Performance

- Initial load: ~200ms
- Build size: ~698KB (gzipped: ~207KB)
- No spinners > 300ms
- Works offline
- Optimized for 60fps interactions

## License

Proprietary - Canon India

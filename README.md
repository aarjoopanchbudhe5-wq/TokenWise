# TokenWise | LLM Cost Optimizer

TokenWise helps teams estimate monthly LLM spending and explore cost-saving opportunities across AI workloads.

**Live Demo:** https://token-wise-sage.vercel.app

**GitHub:** https://github.com/aarjoopanchbudhe5-wq/TokenWise

## Features

- Add and manage multiple LLM workloads.
- Estimate monthly AI API costs.
- Compare current and optimized spending.
- Explore model routing and caching opportunities.
- Save calculator inputs using browser storage.
- View cost breakdowns for individual workloads.

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- Node.js

## Getting Started

Clone the repository:

```bash
git clone https://github.com/aarjoopanchbudhe5-wq/TokenWise.git
cd TokenWise
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Build and Quality Checks

Run the production build:

```bash
npm run build
```

Run automated tests:

```bash
npm run test
```

Run lint checks:

```bash
npm run lint
```

## Testing

The project includes **22 automated tests** covering:

- Cost calculation logic.
- Model pricing data.
- LLM output schema validation.

The latest test run completed successfully with all 22 tests passing.

## Environment Variables

AI-powered workload intake requires server-side LLM configuration.

API keys must be stored securely on the server and must never be exposed in frontend code or committed to GitHub.

The manual workload calculator is available independently of the AI intake configuration.

## Screenshots

### Homepage

![TokenWise Homepage](public/screenshots/homepage.png)

### Workload Calculator

![Workload Calculator](public/screenshots/calculator.png)

### Cost Optimization Results

![Cost Optimization Results](public/screenshots/results.png)

## Trade-offs

1. React and Vite provide a lightweight frontend setup.
2. Deterministic calculations keep cost estimates consistent.
3. AI intake requires server-side LLM configuration.
4. Browser storage preserves calculator inputs.
5. Cost estimates depend on accurate and updated model pricing data.

## Deployment

**Live Application:** https://token-wise-sage.vercel.app

**Source Code:** https://github.com/aarjoopanchbudhe5-wq/TokenWise
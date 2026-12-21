# TokenWise | LLM Cost Optimizer

TokenWise helps teams estimate monthly LLM spending and explore cost-saving opportunities across AI workloads.

**Live Demo:** https://token-wise-sage.vercel.app

**GitHub:** https://github.com/aarjoopanchbudhe5-wq/TokenWise

## Features

- Add multiple LLM workloads.
- Estimate monthly AI costs.
- Compare current and optimized spending.
- Explore cost-saving opportunities.
- Save calculator inputs after refreshing the page.

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- Node.js

## Getting Started

```bash
git clone https://github.com/aarjoopanchbudhe5-wq/TokenWise.git
cd TokenWise
npm install
npm run dev
```

## Build and Tests

```bash
npm run build
npm run test
```

## Environment Variables

AI intake requires server-side LLM configuration. Never expose API keys in frontend code or commit secrets to GitHub.

## Testing

The project has 21 automated tests covering cost calculations, model pricing data, and LLM output schema validation.

## Screenshots and Demo

Add at least three application screenshots and a demo video link before final submission.

## Trade-offs

1. React and Vite provide a lightweight frontend setup.
2. Deterministic calculations keep cost estimates consistent.
3. AI intake requires server-side API configuration.
4. Browser storage preserves calculator inputs.
5. Estimates depend on accurate and updated pricing data.

## Deployment

https://token-wise-sage.vercel.app

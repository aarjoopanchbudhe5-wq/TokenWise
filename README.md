
# TokenWise | LLM Cost Optimizer

TokenWise is an LLM cost optimization tool that helps estimate AI workload costs and explore ways to reduce API expenses.

## Live Demo

https://token-wise-sage.vercel.app

## GitHub Repository

https://github.com/aarjoopanchbudhe5-wq/TokenWise

## Features

- Calculate estimated LLM API costs.
- Add and compare multiple workloads.
- Estimate savings from prompt caching and batch processing.
- View current and optimized cost estimates.
- Save calculator data in browser local storage.
- Responsive user interface.
- Automated tests for pricing and cost calculations.

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- Node.js
- Vitest

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/aarjoopanchbudhe5-wq/TokenWise.git
```

### 2. Open the project folder

```bash
cd TokenWise
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL shown in your terminal.

## Available Scripts

```bash
npm run dev
npm run build
npm run lint
npm run test
```

## Testing

The project includes automated tests for:

- LLM output schema validation
- Cost calculation logic
- Model pricing data

The test suite was run successfully with **22 passing tests**.

## Environment Configuration

The manual calculator works independently.

AI-powered workload intake requires server-side LLM configuration. API keys should always be stored securely on the server and must not be exposed in frontend code.

## Screenshots and Demo

Screenshots and demonstration video are not included in this version.

## Trade-offs and Limitations

- Cost estimates depend on the pricing data configured in the application.
- Actual API costs may vary based on provider pricing and usage.
- AI-powered workload intake requires server-side configuration.
- The calculator provides estimates and does not directly control API usage.

## Deployment

The application is deployed on Vercel.

Live Application: https://token-wise-sage.vercel.app

GitHub: https://github.com/aarjoopanchbudhe5-wq/TokenWise

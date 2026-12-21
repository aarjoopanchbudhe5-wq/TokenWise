# ARCHITECTURE.md

## 1. Project Overview

TokenWise is an LLM Cost Optimizer that helps teams estimate AI workload costs and understand possible cost-saving opportunities.

## 2. Technology Stack

- **Frontend:** React
- **Language:** TypeScript
- **Build Tool:** Vite
- **Styling:** CSS
- **Backend:** Node.js server components
- **Deployment:** Vercel

## 3. Architecture

```text
User
  |
  v
React Frontend
  |
  v
Workload Input
  |
  v
Cost Calculation Engine
  |
  v
Optimization Analysis
  |
  v
Results Dashboard
```

## 4. Data Flow

1. The user enters workload information.
2. The frontend validates the entered values.
3. The cost engine calculates estimated monthly spending.
4. Optimization logic compares possible cost-saving options.
5. Results are displayed in the dashboard.
6. Calculator inputs are saved in browser storage.

## 5. Cost Calculation

The cost engine uses deterministic calculations based on workload volume, token usage, and model pricing data.

Estimated cost:

`(Input Tokens × Input Price + Output Tokens × Output Price) / 1,000,000`

## 6. AI Intake

The AI intake feature is designed to convert plain-English workload descriptions into structured workload data.

It requires server-side LLM configuration. Without the required configuration, users can use the manual workload input.

API keys must never be exposed in frontend code.

## 7. Reliability and Cost Safety

- Validate structured AI output before using it.
- Provide manual input as a fallback.
- Keep cost calculations deterministic.
- Limit input size and API usage when server-side AI is enabled.
- Avoid storing secrets in the repository.

## 8. Scalability Considerations

For higher traffic, the application can be extended with:

- Database-backed report storage.
- Serverless API endpoints.
- Request rate limiting.
- Caching for repeated pricing data.
- Background processing for large workloads.

A target of 10,000 reports per day would require load testing and suitable backend infrastructure before production readiness can be claimed.

## 9. Trade-offs

The current implementation prioritizes a simple frontend and deterministic calculations. Persistent database reports, production AI intake, and high-volume infrastructure require further implementation.

# TESTS.md

## Testing Overview

TokenWise uses automated tests to verify cost calculations, model pricing data, and LLM output schema validation.

## Test Results

**Total automated tests: 21**

All 21 tests passed in the latest recorded test run.

### Test Files

| Test File | Number of Tests | Coverage |
|---|---:|---|
| `src/utils/costEngine.test.ts` | 14 | Cost calculation logic |
| `src/data/modelPricing.test.ts` | 3 | Model pricing data |
| `src/utils/llmOutputSchema.test.ts` | 4 | LLM output schema validation |
| **Total** | **21** | |

## Running Tests

Run the following command:

```bash
npm run test
```

## Production Build

Run:

```bash
npm run build
```

The production build completed successfully in the latest recorded verification.

## Testing Goals

- Verify deterministic cost calculations.
- Check model pricing data.
- Validate structured LLM output.
- Catch errors during development.
- Ensure the application can be built for deployment.

## Limitations

These tests do not establish production readiness, real-world pricing accuracy, or successful operation of an AI API without its server-side configuration.

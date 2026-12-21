# RETRO.md

## 1. What went well during the project?

One of the positive parts of building TokenWise was getting a working application from the initial project setup to a deployed version. I used React, TypeScript, and Vite to build the application. I implemented the workload calculator and deterministic cost calculation logic.

The project also includes automated tests for cost calculations, model pricing data, and LLM output schema validation. The latest recorded test run passed all 21 tests. The production build also completed successfully.

Another useful outcome was deploying the application on Vercel and connecting it to a public GitHub repository. This made the project accessible through a live URL.

I also added browser storage so that workload inputs remain available after refreshing the page. This improved the calculator experience.

Overall, completing the working calculator, tests, and deployment gave me a better understanding of how frontend development, testing, and deployment fit together.

## 2. What were the biggest challenges?

One of the main challenges was building a cost calculator that could handle different providers, models, and workload requirements. Cost estimation needs consistent calculations and reliable pricing information.

Another challenge was the AI Intake feature. The project includes an output schema validator, but a configured server-side LLM integration has not yet been verified. I learned that creating a validator is different from delivering a fully working AI integration.

Documentation was also a challenge because the assignment required several separate documents covering architecture, testing, pricing, model tiers, and business planning.

Working independently meant I had to manage development, testing, deployment, and documentation myself. I learned the importance of breaking a large assignment into smaller tasks and checking each part before moving forward.

## 3. What would you do differently if you started again?

If I started TokenWise again, I would first convert the assignment into a detailed checklist and prioritize the most important requirements.

I would verify official model names, model availability, and pricing information before adding them to the application. This would reduce the risk of presenting inaccurate cost estimates.

I would also design the backend and AI integration earlier instead of treating them as later improvements. Server-side API configuration, validation, fallback behavior, and rate limits should be planned from the beginning.

I would create documentation alongside implementation rather than leaving most documentation until the end.

I would also add continuous integration early so that tests and build checks run automatically whenever code is pushed to GitHub.

Finally, I would test the application with realistic workload examples and collect feedback from potential users before making claims about its usefulness.

## 4. What are the current limitations and what would you improve next?

The current application provides a workload calculator, deterministic cost calculations, optimization insights, automated tests, and a deployed frontend.

However, there are important limitations. The AI Intake feature needs a configured and tested server-side LLM integration. The model catalog and pricing information also need further verification against official provider documentation.

Production features such as persistent report storage, public shareable reports, lead capture, transactional email, and abuse protection need further implementation and testing.

My next priority would be to verify all pricing data and model identifiers. After that, I would complete the AI integration with strict schema validation, server-side API key protection, request limits, and a manual fallback.

I would then work on database-backed reports and lead capture. Finally, I would run accessibility, performance, and security checks before considering the application production-ready.

## 5. What did you learn from this project?

This project helped me understand that building a useful software product involves more than creating a user interface.

I learned how to structure a React and TypeScript application, organize workload data, implement deterministic calculations, and write automated tests. I also gained practical experience with GitHub and Verc
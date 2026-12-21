# METRICS.md

## 1. North Star Metric

**Weekly Completed Workload Analyses**

This metric measures how many users successfully enter workload details and receive a cost analysis each week.

It reflects whether users are getting the main value from TokenWise rather than simply visiting the website.

## 2. Key Input Metrics

### Metric 1: Calculator Start Rate

Percentage of website visitors who begin entering workload information.

**Formula:**

Calculator starts / Total unique visitors × 100

### Metric 2: Calculation Completion Rate

Percentage of users who successfully complete a workload calculation after starting.

**Formula:**

Completed calculations / Calculator starts × 100

### Metric 3: Optimization Engagement Rate

Percentage of completed analyses where users explore optimization recommendations.

**Formula:**

Users exploring optimization results / Completed calculations × 100

## 3. Supporting Metrics

- Number of unique website visitors.
- Number of workloads added.
- Number of completed cost calculations.
- Average number of workload lines per calculation.
- Returning calculator users.
- Errors during calculation or validation.

## 4. Instrumentation Plan

Future analytics instrumentation should track the following events:

| Event | When it occurs |
|---|---|
| `page_view` | User opens the application |
| `calculator_started` | User begins entering workload details |
| `workload_added` | A new workload is added |
| `calculation_completed` | Cost calculation finishes |
| `optimization_viewed` | Optimization results are explored |
| `calculation_error` | Calculation fails |

Analytics should avoid collecting API keys, personal information, or sensitive workload descriptions.

These events are a proposed tracking plan. They are not claimed to be implemented in the current application.

## 5. Weekly Review

Every week, review completed calculations, completion rate, optimization engagement, and user feedback.

Look for patterns in where users stop using the calculator and which workload types they analyze most often.

## 6. Pivot Metric

**Repeat Usage Rate**

If users complete calculations but rarely return, the product may not be providing enough ongoing value.

A low repeat usage rate would suggest exploring recurring cost monitoring, saved reports, pricing alerts, or team collaboration.

## 7. Success Criteria

The initial goal is to validate whether developers can understand their estimated LLM spending and find the optimization analysis useful.

Metrics should guide product improvements rather than being treated as proof of product-market fit.

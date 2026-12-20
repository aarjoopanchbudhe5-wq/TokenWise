
import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { getModelPricing, MODEL_PRICING_CATALOG } from './modelPricing.js';
import { CALCULATOR_PROVIDERS, PROVIDER_MODELS } from './workloadCatalog.js';

const OFFICIAL_DOMAINS = [
  'https://openai.com/',
  'https://platform.claude.com/',
  'https://ai.google.dev/',
  'https://mistral.ai/',
  'https://api-docs.deepseek.com/',
  'https://groq.com/',
];

type PricingProvider = keyof typeof MODEL_PRICING_CATALOG;
type PricingEntry = NonNullable<ReturnType<typeof getModelPricing>>;

const pricingCatalog = MODEL_PRICING_CATALOG as Record<
  PricingProvider,
  Record<string, PricingEntry>
>;

describe('MODEL_PRICING_CATALOG integrity', () => {
  it('covers every provider and model exposed in workloadCatalog', () => {
    for (const provider of CALCULATOR_PROVIDERS) {
      const catalogProvider = provider as PricingProvider;

      expect(pricingCatalog[catalogProvider]).toBeDefined();

      const models = PROVIDER_MODELS[provider];
      expect(models.length).toBeGreaterThan(0);

      for (const model of models) {
        const entry = getModelPricing(provider, model.id);

        expect(
          entry,
          `Missing pricing entry for ${provider}:${model.id}`
        ).not.toBeNull();

        expect(entry?.provider).toBe(provider);
        expect(entry?.modelId).toBe(model.id);
      }
    }
  });

  it('includes official-domain sources only and valid decimal strings or strict nulls', () => {
    for (const provider of CALCULATOR_PROVIDERS) {
      const entries = Object.values(
        pricingCatalog[provider as PricingProvider]
      ) as PricingEntry[];

      for (const entry of entries) {
        expect(
          OFFICIAL_DOMAINS.some((prefix) =>
            entry.sourceUrl?.startsWith(prefix)
          ),
          `Non-official sourceUrl on ${provider}:${entry.modelId}`
        ).toBe(true);

        if (entry.availability === 'verified') {
          expect(entry.inputPer1MTokensUsd).not.toBeNull();
          expect(entry.outputPer1MTokensUsd).not.toBeNull();

          expect(new Decimal(entry.inputPer1MTokensUsd!).gte(0)).toBe(true);
          expect(new Decimal(entry.outputPer1MTokensUsd!).gte(0)).toBe(true);

          expect(entry.verifiedAt).toBeTruthy();
        } else {
          expect(entry.inputPer1MTokensUsd).toBeNull();
          expect(entry.outputPer1MTokensUsd).toBeNull();
          expect(entry.unavailableReason).toBeTruthy();
        }

        if (entry.promptCaching.availability === 'verified') {
          expect(entry.promptCaching.cacheReadPer1MTokensUsd).not.toBeNull();
          expect(entry.promptCaching.cacheWritePer1MTokensUsd).not.toBeNull();
          expect(
            entry.promptCaching.cacheStoragePer1MTokensPerHourUsd
          ).not.toBeNull();

          expect(
            new Decimal(entry.promptCaching.cacheReadPer1MTokensUsd!).gte(0)
          ).toBe(true);

          expect(
            new Decimal(entry.promptCaching.cacheWritePer1MTokensUsd!).gte(0)
          ).toBe(true);

          expect(
            new Decimal(
              entry.promptCaching.cacheStoragePer1MTokensPerHourUsd!
            ).gte(0)
          ).toBe(true);
        } else {
          expect(entry.promptCaching.cacheReadPer1MTokensUsd).toBeNull();
          expect(entry.promptCaching.cacheWritePer1MTokensUsd).toBeNull();
          expect(
            entry.promptCaching.cacheStoragePer1MTokensPerHourUsd
          ).toBeNull();
        }

        if (entry.batch.availability === 'verified') {
          expect(entry.batch.inputPer1MTokensUsd).not.toBeNull();
          expect(entry.batch.outputPer1MTokensUsd).not.toBeNull();

          expect(new Decimal(entry.batch.inputPer1MTokensUsd!).gte(0)).toBe(true);
          expect(new Decimal(entry.batch.outputPer1MTokensUsd!).gte(0)).toBe(true);
        } else {
          expect(entry.batch.inputPer1MTokensUsd).toBeNull();
          expect(entry.batch.outputPer1MTokensUsd).toBeNull();
        }
      }
    }
  });

  it('includes flagship and smallest verified models across all six providers', () => {
    for (const provider of CALCULATOR_PROVIDERS) {
      const verifiedEntries = (
        Object.values(pricingCatalog[provider as PricingProvider]) as PricingEntry[]
      ).filter((entry) => entry.availability === 'verified');

      expect(
        verifiedEntries.some((entry) => entry.tier === 'flagship')
      ).toBe(true);

      expect(
        verifiedEntries.some((entry) => entry.tier === 'smallest')
      ).toBe(true);
    }
  });
});

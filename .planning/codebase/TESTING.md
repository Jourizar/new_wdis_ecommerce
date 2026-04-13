# Testing

## Framework

- **Backend**: Jest 29.x with `@swc/jest` transform
- **Storefront**: No test framework configured (zero testing)
- **Config**: `jest.config.js` at backend root

## Test Types

Three separate test types, each with its own npm script:

| Type | Script | Location |
|------|--------|----------|
| Unit | `test:unit` | `*.unit.spec.ts` alongside source |
| Integration (HTTP) | `test:integration:http` | `integration-tests/http/` |
| Integration (modules) | `test:integration:modules` | `src/modules/<name>/__tests__/` |

## Test Organization

```
integration-tests/
  http/
    health.spec.ts       # Only HTTP integration test that exists
  setup.js              # Global setup — clears MikroORM MetadataStorage

src/modules/<name>/
  __tests__/            # Module integration tests (none written yet)

src/**/*.unit.spec.ts   # Unit tests (none written yet)
```

## Test Patterns

### HTTP Integration Test (from `integration-tests/http/health.spec.ts`)

```typescript
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"

medusaIntegrationTestRunner({
  testSuite: ({ api }) => {
    it("GET /health returns 200", async () => {
      const res = await api.get("/health")
      expect(res.status).toBe(200)
    })
  }
})
```

### Global Setup (`integration-tests/setup.js`)

Clears MikroORM `MetadataStorage` between test runs to avoid entity registration conflicts.

## Mocking

- No mocking infrastructure in place
- HTTP integration tests use a real Medusa server (no mocks)

## Fixtures & Factories

- None — only a seed script for dev data (`src/scripts/seed.ts`)

## Coverage

- No coverage thresholds configured
- No coverage reporting set up

## Current State

- **Only 1 test exists**: `integration-tests/http/health.spec.ts` (health ping)
- No unit tests written
- No module integration tests written
- Storefront has zero test infrastructure

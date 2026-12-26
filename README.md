# easy-ai

[![CI](https://github.com/aman5062/easy-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/aman5062/easy-ai/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@easyai-labs/easy-ai.svg)](https://www.npmjs.com/package/@easyai-labs/easy-ai)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**A small TypeScript framework for adding AI features to Node.js apps: JSON output, caching, model routing, retrieval and traces.**

> **Alpha:** the API may change between releases.

## Install

```bash
npm install @easyai-labs/easy-ai
export OPENAI_API_KEY="your-key"
```

Requires Node.js 18 or later.

## Quick start

```typescript
import { createAI } from '@easyai-labs/easy-ai';

const ai = createAI();

console.log(await ai.ask('What is vector search?'));
console.log(ai.getUsage()); // tokens, estimated cost, requests, cache hits
```

## Structured output

```typescript
const profile = await ai.askStructured<{ name: string; role: string }>(
  'Extract a profile: Sam is a TypeScript engineer.',
  {
    outputSchema: {
      description: 'Developer profile',
      schema: { name: 'string', role: 'string' }
    }
  }
);
```

The schema guides the model, and the reply is parsed as JSON. It is not validated against the schema, so check the fields you depend on.

## Plugins

```typescript
import { createAI, useCache, useGuard } from '@easyai-labs/easy-ai';

const ai = createAI()
  .use(useCache({ ttl: 3600 }))
  .use(useGuard({ minLength: 20 }));
```

| Plugin | What it does |
|---|---|
| `useCache()` | Reuses answers for identical or similarly worded questions, in memory |
| `useRouter()` | Sends simple and complex questions to different models |
| `useRAG()` | Adds relevant passages from a text file or string to the prompt |
| `useGuard()` | Checks the answer, retries, then returns a fallback message |
| `useDebug()` | Logs the steps, tokens and cost of each request |

`useRAG()` reads plain text, not PDFs, and matches on words rather than embeddings.

## Auto mode

Auto mode is on by default. It picks a model and decides when to use the cache and retrieval, using simple rules about the question. Turn it off to choose the model yourself, or to use retrieval on every question:

```typescript
const ai = createAI({ auto: false, model: 'gpt-4o-mini' });
```

## Other providers

Point it at any OpenAI-compatible API:

```typescript
const ai = createAI({
  auto: false,
  baseURL: 'https://your-provider.example/v1',
  apiKey: process.env.PROVIDER_API_KEY,
  model: 'your-model'
});
```

For anything else, pass your own adapter as `providerInstance`.

## Traces

```typescript
await ai.ask('Explain model routing');
console.log(ai.getTrace()); // each step, how long it took, and whether it was skipped
```

## Command line

```bash
npx @easyai-labs/easy-ai ask "What is AI?"
npx @easyai-labs/easy-ai ask "Explain transformers" --trace
```

## Development

```bash
npm install
npm run build
npm test
```

## License

[MIT](LICENSE)

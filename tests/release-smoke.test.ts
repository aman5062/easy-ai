import assert from 'node:assert/strict';
import { createAI, LLMProvider, useRouter } from '../src';

async function main(): Promise<void> {
  const provider = new LLMProvider({
    model: 'gpt-3.5-turbo',
    providerInstance: {
      name: 'release-smoke-mock',
      query: async (_prompt, options) => {
        if (options?.outputMode === 'json' || options?.outputSchema) {
          return {
            answer: JSON.stringify({ ok: true }),
            raw: JSON.stringify({ ok: true }),
            model: options?.model,
            tokens: 1,
            cost: 0,
            cached: true
          };
        }

        return {
          answer: 'release smoke ok',
          raw: 'release smoke ok',
          model: options?.model,
          tokens: 1,
          cost: 0,
          cached: true
        };
      }
    }
  });

  const ai = createAI({
    auto: true,
    providerInstance: {
      name: 'release-smoke-mock',
      query: async (prompt, options) => provider.query(prompt, options)
    }
  });

  const answer = await ai.ask('hello');
  assert.equal(answer, 'release smoke ok');

  const structured = await ai.askStructured<{ ok: boolean }>('return json', {
    outputSchema: { description: 'release smoke' }
  });
  assert.equal(structured.ok, true);

  const modelsUsed: Array<string | undefined> = [];
  const recorder = {
    name: 'model-recorder',
    query: async (_prompt: string, options?: { model?: string }) => {
      modelsUsed.push(options?.model);
      return { answer: 'ok', tokens: 1, cost: 0 };
    }
  };
  await createAI({ auto: true, model: 'my-model', providerInstance: recorder }).ask('hello');
  await createAI({ auto: true, providerInstance: recorder }).ask('hello');
  await createAI({ auto: true, model: 'my-model', providerInstance: recorder })
    .use(useRouter({ simple: 'small-model' }))
    .ask('hello');
  assert.deepEqual(modelsUsed, ['my-model', 'gpt-3.5-turbo', 'small-model']);

  console.log('release smoke tests passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

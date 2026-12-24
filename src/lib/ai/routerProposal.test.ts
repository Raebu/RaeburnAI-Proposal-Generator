import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { fallbackProposal, generateProposal } from './generateProposal';
import { proposalInputSchema } from '~/lib/proposals/schema';

const input = proposalInputSchema.parse({ clientName: 'Acme Ltd', currentPain: 'Slow quoting' });

describe('generateProposal via the RaeburnAI Router', () => {
  let server: Server;
  let url: string;
  let status = 200;
  let content = '';
  let seen: { authorization?: string; path?: string } = {};

  beforeAll(async () => {
    server = createServer((request, response) => {
      request.resume();
      request.on('end', () => {
        seen = { authorization: request.headers.authorization, path: request.url };
        response.writeHead(status, { 'content-type': 'application/json' });
        response.end(JSON.stringify({ choices: [{ message: { content } }] }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => {
    server.close();
  });
  afterEach(() => vi.unstubAllEnvs());

  function configure() {
    vi.stubEnv('RAEBURNAI_ROUTER_URL', url);
    vi.stubEnv('RAEBURNAI_ROUTER_KEY', 'router-key');
  }

  it('takes the narrative from the model and keeps figures deterministic', async () => {
    configure();
    status = 200;
    content = JSON.stringify({ executiveSummary: 'Acme can quote faster.', proposal: 'Save 90% today', pricing: [] });
    const result = await generateProposal(input);
    const draft = fallbackProposal(input);
    expect(seen).toEqual({ authorization: 'Bearer router-key', path: '/v1/chat/completions' });
    expect(result.executiveSummary).toBe('Acme can quote faster.');
    expect(result.proposal).toBe(draft.proposal);
    expect(result.pricing).toEqual(draft.pricing);
    expect(result.roiEstimate).toEqual(draft.roiEstimate);
  });

  it.each([[503, ''], [200, 'not json']])('falls back to the template on %s %s', async (code, body) => {
    configure();
    status = code;
    content = body;
    await expect(generateProposal(input)).resolves.toEqual(fallbackProposal(input));
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

const post = (query: string, body: unknown) =>
  POST(new Request(`http://localhost/api/proposals${query}`, { method: 'POST', body: JSON.stringify(body) }));

describe('draft proposals', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('returns calculated sections without calling a model', async () => {
    // An unreachable router: the draft must not depend on it.
    vi.stubEnv('RAEBURNAI_ROUTER_URL', 'http://127.0.0.1:1');
    vi.stubEnv('RAEBURNAI_ROUTER_KEY', 'x'.repeat(40));
    const response = await post('?draft=1', { clientName: 'Acme' });
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.draft).toBe(true);
    expect(data.proposal.pricing).toHaveLength(3);
  });

  it('still validates input', async () => {
    expect((await post('?draft=1', {})).status).toBe(400);
  });
});

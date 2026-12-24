import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { proxy } from './proxy';

const call = (authorization?: string) =>
  proxy(new NextRequest('http://localhost/api/proposals', { headers: authorization ? { authorization } : {} }));

describe('access control', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('refuses a paid model without a password in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('OPENAI_API_KEY', 'test-value');
    vi.stubEnv('PROPOSAL_ACCESS_PASSWORD', '');
    expect(call().status).toBe(503);
  });

  it('requires the configured password', () => {
    vi.stubEnv('PROPOSAL_ACCESS_PASSWORD', 'correct horse');
    expect(call().status).toBe(401);
    expect(call(`Basic ${btoa('u:wrong')}`).status).toBe(401);
    expect(call(`Basic ${btoa('u:correct horse')}`).status).toBe(200);
  });
});

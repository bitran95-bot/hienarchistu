// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock('stripe', () => ({
  default: class { checkout = { sessions: { create } }; },
}));

async function invoke(body: unknown) {
  const { default: handler } = await import('../../api/create-checkout');
  const req = { body, method: 'POST', headers: {} } as VercelRequest;
  const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() };
  await handler(req, res as unknown as VercelResponse);
  return res;
}

describe('create-checkout API', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    create.mockReset();
  });

  it('refuses paid checkout while sales are closed', async () => {
    vi.stubEnv('PAID_CHECKOUT_ENABLED', '');
    const res = await invoke({ productId: 'p1', productName: 'Family', price: 1 });
    expect(res.status).toHaveBeenCalledWith(503);
    expect(create).not.toHaveBeenCalled();
  });
});

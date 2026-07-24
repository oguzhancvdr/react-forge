import { describe, expect, it, vi } from 'vitest';
import { requireAccess } from './authorization-middleware';

const request = new Request('http://localhost/app?tab=overview');
async function getRejectedResponse(run: () => unknown): Promise<Response> {
  try {
    await run();
  } catch (error) {
    return error as Response;
  }
  throw new Error('Expected middleware to reject.');
}

describe('requireAccess', () => {
  it('continues when the authenticated user meets the requirement', async () => {
    const next = vi.fn().mockResolvedValue('continued');
    const middleware = requireAccess({ requiredPermissions: ['resource:view'] });

    await expect(
      middleware(
        {
          context: {
            get: () => ({ permissions: ['resource:view'], roles: ['MEMBER'] }),
          },
          request,
        } as never,
        next as never,
      ),
    ).resolves.toBe('continued');

    expect(next).toHaveBeenCalledOnce();
  });

  it('redirects unauthenticated users to login', async () => {
    const middleware = requireAccess({ requiredPermissions: ['resource:view'] });

    const response = await getRejectedResponse(() =>
      middleware(
        {
          context: { get: () => undefined },
          request,
        } as never,
        vi.fn() as never,
      ),
    );

    expect(response).toMatchObject({ status: 302 });
    expect(response.headers.get('Location')).toBe('/login?redirectTo=%2Fapp%3Ftab%3Doverview');
  });

  it('returns forbidden when permissions are insufficient', async () => {
    const middleware = requireAccess({ requiredPermissions: ['resource:manage'] });

    const response = await getRejectedResponse(() =>
      middleware(
        {
          context: {
            get: () => ({ permissions: ['resource:view'], roles: ['MEMBER'] }),
          },
          request,
        } as never,
        vi.fn() as never,
      ),
    );

    expect(response).toMatchObject({ status: 403, statusText: 'Forbidden' });
  });
});

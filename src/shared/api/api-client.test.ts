import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import * as z from 'zod';

import { apiClient } from '@/shared/api/api-client';
import { server } from '@/test/msw/server';

const userSchema = z.object({
  id: z.string(),
  name: z.string(),
});

type User = z.infer<typeof userSchema>;

describe('apiClient', () => {
  it('returns a schema-validated response', async () => {
    server.use(
      http.get('*/api/users/1', () => {
        return HttpResponse.json({
          id: '1',
          name: 'Test User',
        });
      }),
    );

    const user = await apiClient.get<User>('/users/1', {
      schema: userSchema,
    });

    expect(user).toEqual({
      id: '1',
      name: 'Test User',
    });
  });

  it('throws an ApiError for an unsuccessful response', async () => {
    server.use(
      http.get('*/api/users/1', () => {
        return HttpResponse.json(
          {
            message: 'Service unavailable.',
          },
          {
            status: 503,
          },
        );
      }),
    );

    await expect(apiClient.get('/users/1')).rejects.toMatchObject({
      code: 'HTTP_ERROR',
      name: 'ApiError',
      status: 503,
    });
  });

  it('rejects a response that does not match its schema', async () => {
    server.use(
      http.get('*/api/users/1', () => {
        return HttpResponse.json({
          id: 123,
          name: null,
        });
      }),
    );

    await expect(
      apiClient.get<User>('/users/1', {
        schema: userSchema,
      }),
    ).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
      name: 'ApiError',
    });
  });
});

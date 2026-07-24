import * as z from 'zod';

export const authenticatedUserSchema = z.object({
  id: z.string(),
  displayName: z.string().min(1),

  roles: z.array(z.string()).default([]),

  permissions: z.array(z.string()).default([]),
});

export type AuthenticatedUser = z.infer<typeof authenticatedUserSchema>;

import { mutationOptions } from '@tanstack/react-query';

import { login } from './login';

export const loginMutationOptions = mutationOptions({
  mutationFn: login,
});

import { mutationOptions } from '@tanstack/react-query';

import { logout } from './logout';

export const logoutMutationOptions = mutationOptions({
  mutationFn: logout,
});

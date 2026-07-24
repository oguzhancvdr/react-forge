import { useMatches } from 'react-router';

const APPLICATION_NAME = 'Frontend Architecture Template';

export type AppRouteHandle = {
  description?: string;
  requiresAuth?: boolean;
  title: string;
};

function isAppRouteHandle(value: unknown): value is AppRouteHandle {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    typeof value.title === 'string'
  );
}

export function RouteMetadata() {
  const matches = useMatches();

  const activeHandle = [...matches]
    .reverse()
    .map((match) => match.handle)
    .find(isAppRouteHandle);

  const documentTitle = activeHandle
    ? `${activeHandle.title} | ${APPLICATION_NAME}`
    : APPLICATION_NAME;

  return (
    <>
      <title>{documentTitle}</title>

      {activeHandle?.description ? (
        <meta content={activeHandle.description} name="description" />
      ) : null}
    </>
  );
}

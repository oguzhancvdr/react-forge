// @ts-check

/** @type {import('dependency-cruiser').IConfiguration} */
const config = {
  forbidden: [
    {
      name: 'no-circular',
      comment: 'Circular dependencies make module initialization and refactoring unpredictable.',
      severity: 'error',
      from: {},
      to: {
        circular: true,
      },
    },

    {
      name: 'no-import-main',
      comment:
        'src/main.tsx is the browser entry point and must never be imported by application code.',
      severity: 'error',
      from: {},
      to: {
        path: '^src/main\\.tsx$',
      },
    },

    {
      name: 'shared-not-to-app',
      comment: 'Shared code must remain independent from the application composition layer.',
      severity: 'error',
      from: {
        path: '^src/shared/',
      },
      to: {
        path: '^src/app/',
      },
    },

    {
      name: 'features-not-to-app',
      comment: 'Features must not depend on the application composition layer.',
      severity: 'error',
      from: {
        path: '^src/features/',
      },
      to: {
        path: '^src/app/',
      },
    },

    {
      name: 'no-cross-feature-imports',
      comment: 'A feature may import its own files and shared code, but not another feature.',
      severity: 'error',
      from: {
        path: '^src/features/([^/]+)/.+',
      },
      to: {
        path: '^src/features/([^/]+)/.+',
        pathNot: '^src/features/$1/.+',
      },
    },

    {
      name: 'only-app-composes-features',
      comment:
        'Feature implementation may only be imported by the app layer or by files inside that feature.',
      severity: 'error',
      from: {
        pathNot: ['^src/app/', '^src/features/'],
      },
      to: {
        path: '^src/features/',
      },
    },
  ],

  options: {
    doNotFollow: {
      path: 'node_modules',
    },

    tsConfig: {
      fileName: './tsconfig.app.json',
    },

    tsPreCompilationDeps: true,
  },
};

export default config;

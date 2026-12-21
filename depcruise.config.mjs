const NOT_SHIPPED = ['(^|/)(?:__tests__|stories)/', '^src/testing/'];
const INFRA_WRAPPERS =
  '^src/infra/(?:config|date|haptics|i18n|logger|monitoring|permissions|toaster)/';

/** @type {import('dependency-cruiser').IConfiguration} */
const config = {
  extends: './depcruise.base.mjs',
  forbidden: [
    {
      name: 'domain-only-to-domain',
      comment:
        'The domain layer holds pure code. It imports only domain/ and Zod. Move code that needs another layer or an SDK to application/ or infra/.',
      severity: 'error',
      from: { path: '^src/domain/', pathNot: NOT_SHIPPED },
      to: { pathNot: ['^src/domain/', '(^|/)node_modules/zod/'] },
    },
    {
      name: 'infra-not-to-upper-layers',
      comment:
        'An adapter imports only domain/ and other adapters. Move the workflow to application/, or keep the helper in infra/.',
      severity: 'error',
      from: { path: '^src/infra/', pathNot: NOT_SHIPPED },
      to: { path: '^src/(?:features|application|shared)/' },
    },
    {
      name: 'shared-not-to-upper-layers',
      comment:
        'Shared code has no business knowledge. Pass the value as a prop or a parameter, or move the code to the feature or the workflow that owns it.',
      severity: 'error',
      from: { path: '^src/shared/', pathNot: NOT_SHIPPED },
      to: { path: '^src/(?:features|application)/' },
    },
    {
      name: 'application-not-to-features',
      comment:
        'An app-wide workflow does not import a feature. Move the code that both need to application/ or shared/.',
      severity: 'error',
      from: { path: '^src/application/', pathNot: NOT_SHIPPED },
      to: { path: '^src/features/' },
    },
    {
      name: 'not-to-app',
      comment:
        'Only a route imports from app/. Move the code to the feature or the layer that owns it.',
      severity: 'error',
      from: { path: '^src/', pathNot: ['^src/app/', ...NOT_SHIPPED] },
      to: { path: '^src/app/' },
    },
    {
      name: 'features-and-shared-infra-wrappers-only',
      comment:
        'Features and shared code import only the infra wrappers. A feature reaches this adapter through application/. Shared code gets the value as a prop or a parameter.',
      severity: 'error',
      from: {
        path: '^src/(?:features|shared)/',
        // The subscription feature is a departure from this rule: see docs/rules/README.md.
        pathNot: ['^src/features/subscription/', ...NOT_SHIPPED],
      },
      to: { path: '^src/infra/', pathNot: INFRA_WRAPPERS },
    },
    {
      name: 'feature-not-to-feature-internals',
      comment:
        'A feature imports another feature only through its index.ts. Export the code there, or move it to application/ or shared/.',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/', pathNot: NOT_SHIPPED },
      to: {
        path: '^src/features/',
        pathNot: ['^src/features/$1/', '^src/features/[^/]+/index[.]ts$'],
      },
    },
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
  },
};

export default config;

// https://docs.expo.dev/guides/using-eslint/
// Agent guardrails for React: ADR 0010 and apps/mobile/AGENTS.md, "React rules".
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Reanimated 4 under the React Compiler: shared values use .get() / .set(), never .value.
// Tracks names bound to Reanimated hooks in the file and reports `name.value`.
const SHARED_VALUE_HOOKS = new Set(['useSharedValue', 'useDerivedValue', 'useScrollOffset', 'useScrollViewOffset']);
const ionie = {
  rules: {
    'reanimated-get-set': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        const names = new Set();
        return {
          VariableDeclarator(node) {
            const callee = node.init && node.init.type === 'CallExpression' ? node.init.callee : null;
            if (callee && callee.type === 'Identifier' && SHARED_VALUE_HOOKS.has(callee.name) && node.id.type === 'Identifier') {
              names.add(node.id.name);
            }
          },
          'MemberExpression:exit'(node) {
            if (!node.computed && node.property.name === 'value' && node.object.type === 'Identifier' && names.has(node.object.name)) {
              context.report({ node, message: `Use ${node.object.name}.get() / .set() instead of .value (React Compiler, Reanimated 4).` });
            }
          },
        };
      },
    },
  },
};

const memoMessage =
  'The React Compiler memoizes for you (ADR 0010). Remove it, or disable this line with a reason if a library needs a stable reference.';

module.exports = defineConfig([
  expoConfig,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { ionie },
    rules: {
      'ionie/reanimated-get-set': 'error',
      // eslint-config-expo already enables the React Compiler rules (react-hooks 7, recommended).
      // Promote the remaining warnings to errors so `pnpm check` fails instead of scrolling past.
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/incompatible-library': 'error',
      'react-hooks/unsupported-syntax': 'error',
      'react/no-unknown-property': 'error',
      'react/no-this-in-sfc': 'error',
      // Manual memoization is noise once the compiler runs, and agents add it by reflex.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', importNames: ['useMemo', 'useCallback', 'memo'], message: memoMessage },
            {
              name: 'react-native',
              importNames: ['ActivityIndicator'],
              message: 'ionie never shows a spinner (Juraj, 20 Nov 2026). Use <Skeleton variant=...> from @/components/Skeleton.',
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='React'][property.name=/^(useMemo|useCallback|memo)$/]",
          message: memoMessage,
        },
        {
          selector: "ClassDeclaration[superClass.property.name=/^(Component|PureComponent)$/]",
          message: 'Use function components (apps/mobile/AGENTS.md, "React rules").',
        },
        {
          selector: "ClassDeclaration[superClass.name=/^(Component|PureComponent)$/]",
          message: 'Use function components (apps/mobile/AGENTS.md, "React rules").',
        },
      ],
    },
  },
  {
    ignores: ['dist/*', '.server/*', 'api/*'],
  },
]);

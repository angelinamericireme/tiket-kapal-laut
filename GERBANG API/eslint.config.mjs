import globals from 'globals';
import pluginJs from '@eslint/js';

export default [
    {
        ignores: ['node_modules', 'dist'],
    },
    {
        files: ['**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: {
                ...globals.node,
            },
        },
    },
    pluginJs.configs.recommended,
    {
        rules: {
            'no-unused-vars': ['warn', { varsIgnorePattern: '^[A-Z_]' }],
            'no-undef': 'error',
        },
    },
];

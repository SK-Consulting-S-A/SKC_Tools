import js from "@eslint/js";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";

export default [
    { ignores: ["out/**"] },
    js.configs.recommended,
    ...tsPlugin.configs["flat/recommended"],
    {
        files: ["**/*.ts"],
        languageOptions: {
            parser: tsParser,
            ecmaVersion: 2020,
            sourceType: "module"
        },
        rules: {
            // `new Error(message, { cause })` needs lib ES2022; tsconfig targets ES2020.
            "preserve-caught-error": "off",
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
        }
    }
];

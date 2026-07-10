import js from "@eslint/js";
import react from "eslint-plugin-react";

export default [
    js.configs.recommended,
    {
        files: ["src/**/*.{js,jsx}"],
        plugins: {
            react,
        },
        languageOptions: {
            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
            },
            globals: {
                window: "readonly",
                document: "readonly",
                fetch: "readonly",
                console: "readonly",
                alert: "readonly",
                TextDecoder: "readonly",
            }
        },
        rules: {
            "react/jsx-uses-react": "error",
            "react/jsx-uses-vars": "error",
        },
    },
];

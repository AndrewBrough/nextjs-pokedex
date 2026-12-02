import type { CodegenConfig } from "@graphql-codegen/cli";

/**
 * Generates TypeScript types for our PokeAPI queries from the committed schema.graphql.
 * Never calls PokeAPI. Run with `npm run codegen`.
 */
const config: CodegenConfig = {
  schema: "schema.graphql",
  documents: ["app/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
  ignoreNoDocuments: true,
  generates: {
    "lib/graphql/generated/": {
      preset: "client",
      config: {
        // Queries become typed strings, sent with the built-in fetch (no GraphQL client).
        documentMode: "string",
        useTypeImports: true,
        enumsAsTypes: true,
      },
      presetConfig: {
        fragmentMasking: false,
      },
    },
  },
};

export default config;

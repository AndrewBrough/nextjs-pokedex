import type { CodegenConfig } from "@graphql-codegen/cli";

/**
 * Downloads PokeAPI's GraphQL schema once, by introspection, into schema.graphql.
 * Run only when the schema needs refreshing: `npm run schema:pull`.
 * Day-to-day codegen (codegen.ts) reads the committed file and never calls PokeAPI.
 */
const config: CodegenConfig = {
  schema: "https://graphql.pokeapi.co/v1beta2",
  generates: {
    "schema.graphql": {
      plugins: ["schema-ast"],
    },
  },
};

export default config;

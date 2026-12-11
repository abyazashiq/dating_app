# Feature registry

Exactly the master's 240 canonical keys across 40 dimensions / eight domains.
`index.ts` retains immutable metadata v2 in `legacyFeatureDefinitions`; nineteen
reviewed overrides in `typed.ts` add metadata v3 with controlled value kinds,
units/bounds and actual-condition allowlists. All other keys remain unchanged.

Use the assessment public index for integration, including
`getFeatureDefinition(id,version)` and `validateFeatureValue`. Profile state
`valueDefinitionVersion` identifies the value's definition, not profile version.
Never cast historical categorical bands to numbers, dates or real region IDs.
See `docs/FEATURE_COVERAGE.md` for exact typed paths and limitations.

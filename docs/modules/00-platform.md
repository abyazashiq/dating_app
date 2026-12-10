# M00 — Platform (primary)
Authority: master §§3,15–18. Own root config, core/contracts, layouts, migration
integration and smoke gates. Freeze contracts before parallel work. Provide guarded
cookie APIs, validated evaluation configuration, rate limits, no-store headers,
shared shell tokens. Never implement a local-state substitute for Postgres.
Dependencies: all module handoffs. Checklist D01,D03,T05. Completion: npm ci,
content validation, typecheck/lint/build and recorded real smoke results.

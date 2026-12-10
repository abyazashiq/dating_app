import "server-only";
export { getResearchConsent, setResearchConsent, recordOutcome, getResearchDashboard, releaseResearchDashboard, getOperationalMetrics } from "./service";
export { researchConsentSchema } from "./types";
export type { ResearchDashboard } from "./types";

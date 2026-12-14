import { initialAssessment } from "./initial";
import type { AssessmentSnapshot } from "./types";

/** Navigation progress, not readiness or confidence about a person. */
export function assessmentProgress(snapshot: AssessmentSnapshot) {
  const progress = initialAssessment(snapshot);
  return { ...progress, explored: progress.answered };
}

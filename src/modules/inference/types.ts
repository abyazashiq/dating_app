export interface ReflectionCard {
  id: string; profileVersion: number; featureRefs: string[]; evidenceRefs: string[];
  sentence: string; explanation: string; uncertainty: string; visibility: "private";
  confirmationState: "confirmed" | "unconfirmed"; conflict: boolean;
}

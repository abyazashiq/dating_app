export const mechanics = [
  { id: "mind", name: "Read My Mind", description: "Choose privately, and optionally guess your partner’s pick." },
  { id: "adventure", name: "Our Little Adventure", description: "Plan a fictional outing, then propose a shared arrangement." },
  { id: "story", name: "The Story Behind It", description: "Pick a memory doorway. Share only the story you want to tell." },
  { id: "perspectives", name: "Switch Perspectives", description: "Try a neutral dilemma from two different viewpoints." },
  { id: "life", name: "Build a Life", description: "Both opt into hypothetical future routines. No commitments required." },
  { id: "new", name: "Something New", description: "Trade a recommendation or choose an experiment together." },
] as const;
export type Mechanic = typeof mechanics[number]["id"];

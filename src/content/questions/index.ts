import { lookingFor } from "./looking-for";
import { lifeImagine } from "./life-imagine";
import { moneyMeaning } from "./money-meaning";
import { complicated } from "./complicated";
import { homeBelonging } from "./home-belonging";
import { everyday } from "./everyday";
import { matters } from "./matters";
import { adventures } from "./adventures";
import type { AuthoredItem } from "@/src/modules/assessment/types";

export const chapters = [
  { id: "looking-for", title: "What you're looking for", description: "Intentions, pace and possible futures.", items: lookingFor },
  { id: "life-imagine", title: "The life you imagine", description: "Work, learning and where life could take you.", items: lifeImagine },
  { id: "money-meaning", title: "Money and meaning", description: "Resources, responsibilities and a shared home.", items: moneyMeaning },
  { id: "complicated", title: "When life gets complicated", description: "Support, disagreement and personal space.", items: complicated },
  { id: "home-belonging", title: "Home and belonging", description: "Family, culture and the places that matter.", items: homeBelonging },
  { id: "everyday", title: "Your everyday world", description: "Friends, routines and realistic time together.", items: everyday },
  { id: "matters", title: "What matters to you", description: "Values, with entirely optional belief and public-issue topics.", items: matters },
  { id: "adventures", title: "The adventures ahead", description: "Exploration and plans that may change.", items: adventures },
] satisfies { id: string; title: string; description: string; items: Record<string, readonly AuthoredItem[]> }[];

export const authoredItems = chapters.flatMap(chapter =>
  Object.entries(chapter.items).flatMap(([dimension, items]) =>
    items.map(([suffix, prompt, choices]) => ({
      id: `${dimension}.${suffix}`, dimension, chapterId: chapter.id, prompt, choices: choices.split("|"),
    }))));

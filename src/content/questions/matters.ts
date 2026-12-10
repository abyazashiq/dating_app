import type { AuthoredItem } from "@/src/modules/assessment/types";
export const matters: Record<string, readonly AuthoredItem[]> = {
  "world.politics": [
    ["economic_issue_positions", "Optional: what approach to public support for essential services do you personally favour?", "Primarily public provision|A mix of public and private provision|Primarily private provision with safeguards|I am still considering the tradeoffs"],
    ["social_issue_positions", "Optional: how should a community handle competing uses of a shared public space?", "Prioritise broad public access|Protect existing community uses|Negotiate specific shared arrangements|Depends on the space and people affected"],
    ["civic_participation", "Optional: how would you want civic participation to fit your life?", "Regular local involvement|Occasional volunteering or meetings|Mostly staying informed|Keep it a small part of my life"],
    ["discussion_frequency", "Optional: how often would you enjoy discussing public issues with a partner?", "Frequently|Occasionally|Rarely|Only when a decision affects us"],
    ["disagreement_acceptance", "Optional: could disagreement on a public issue coexist in your relationship?", "Yes, with respect|Only on some issues|Broad agreement matters to me|I need to consider the specific issue"],
    ["issue_importance", "Optional: how central is agreement on explicitly discussed public issues to your choice of partner?", "Essential on selected issues|Important but not always decisive|Less important than how we discuss them|Not currently sure"],
  ],
  "world.belief": [
    ["self_declared_belief", "Optional: which broad self-description would you choose, without an inferred label?", "Religious|Spiritual without a religion|Neither religious nor spiritual|Exploring my beliefs"],
    ["observance", "Optional: how much space do your chosen observances take in daily life?", "Daily practices|Regular occasions|Selected celebrations|No current observance"],
    ["household_practices", "Optional: how would you want belief-related practices handled at home?", "Shared practices matter|Make room for separate practices|Keep home practices mostly secular|Discuss specific practices together"],
    ["interbelief_acceptance", "Optional: could a partner with different beliefs be acceptable to you?", "Yes|With agreed household arrangements|Shared beliefs are important to me|I am undecided"],
    ["conversion_expectation", "Optional: would you expect a partner to change their beliefs?", "No expectation|Only if independently chosen|A shared belief is a requirement for me|I need to think about this"],
    ["celebration_preferences", "Optional: which approach to belief-related celebrations would you enjoy?", "Celebrate both backgrounds|Selected shared occasions|Keep observances separate|Create secular shared traditions"],
  ],
  "world.ethics": [
    ["truthfulness_expectation", "A minor omission avoids immediate awkwardness. What agreement would you prefer?", "Raise relevant facts promptly|Allow time to find the right moment|Discuss what counts as relevant|Depends on the impact"],
    ["fairness_norm", "Two people contribute differently to a shared project. What feels fair?", "Comparable effort|Contribution by capacity|Equal shares|Agree on the arrangement in advance"],
    ["accountability", "A shared task was forgotten. What response would help you move forward?", "Acknowledge it plainly|Make a repair plan|Understand what got in the way|Change the system together"],
    ["generosity_priority", "Where would you most like generosity to show up in everyday life?", "Time for people|Practical help|Giving within a budget|Small spontaneous gestures"],
    ["loyalty_definition", "What does being on a partner's side mean to you?", "Support privately and speak honestly|Stand together publicly|Protect agreed confidences|Ask what support is wanted"],
    ["moral_context", "When a shared rule meets an unusual situation, what helps you decide?", "Keep the agreed rule|Consider the people affected|Discuss an explicit exception|Revisit the principle together"],
  ],
  "world.social": [
    ["equality_expectations", "How should partners have a voice in decisions that affect both?", "Equal say regardless of resources|Lead in agreed areas with equal veto|Discuss each decision together|Use a process we define"],
    ["decision_power", "If one person earns more, how should that affect shared decision-making?", "It should not increase their authority|Consider contributions without extra authority|Define roles by mutual agreement|I want to discuss the details"],
    ["personal_freedoms", "What is your starting point for each partner's independent choices?", "Freedom within explicit commitments|Consult on choices affecting both|Frequent mutual consultation|Define boundaries topic by topic"],
    ["community_duty", "How much time would you want to set aside for community responsibilities?", "A regular commitment|Occasional projects|Only when an immediate need arises|No planned commitment"],
    ["diversity_acceptance", "How would you feel about a shared social circle with varied backgrounds and views?", "Comfortable and interested|Comfortable with respectful boundaries|Prefer some shared reference points|Depends on specific behaviour"],
    ["public_expression", "How public would you want your own views on shared issues to be?", "Speak publicly when relevant|Discuss within trusted circles|Mostly keep them private|Decide issue by issue"],
  ],
};

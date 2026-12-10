import type { AuthoredItem } from "@/src/modules/assessment/types";
export const lookingFor: Record<string, readonly AuthoredItem[]> = {
  "rel.intent": [
    ["objective", "What kind of connection are you choosing to look for now?", "A lasting relationship|A relationship that can grow|Companionship without a fixed destination|Still deciding"],
    ["commitment_desire", "How central is building a committed partnership in your life right now?", "A current priority|Important, alongside other plans|Something I could welcome|Not a priority now"],
    ["desired_duration", "When you picture this working out, what horizon do you hope for?", "A life together|Several years and then review|No fixed horizon|I cannot say yet"],
    ["marriage_openness", "Would marriage be part of a relationship you would consider?", "Yes|Possibly|No|Undecided"],
    ["companionship_priority", "What place would ordinary companionship have in your week?", "A daily anchor|Several shared moments|Occasional intentional time|It depends on the week"],
    ["intent_certainty", "How settled do your current relationship goals feel?", "Settled for now|Fairly clear|Actively exploring|Likely to change soon"],
  ],
  "rel.pace": [
    ["meeting_pace", "After a comfortable first conversation, when would you prefer to meet?", "Within a few days|After a week or two|After several weeks|Decide together without a deadline"],
    ["disclosure_pace", "How would you like personal stories to unfold with someone new?", "Gradually over many meetings|A little depth early on|Openly once trust feels mutual|Let each topic set its own pace"],
    ["exclusivity_timing", "When would you want to discuss whether you are dating exclusively?", "Before the first date|After a few dates|Once feelings develop|No set point, but discuss explicitly"],
    ["milestone_timing", "How do you prefer to approach relationship milestones?", "Discuss a rough timeline early|Let them emerge and then talk|Review at agreed intervals|Keep timing open"],
    ["ambiguity_tolerance", "If neither of you has named the relationship yet, what would you need?", "A clear conversation soon|A check-in date|Room to explore without a label|Depends on our existing agreements"],
    ["relationship_checkins", "How often would an intentional conversation about the relationship help you?", "Weekly|Monthly|At major changes|When either of us requests one"],
  ],
  "rel.structure": [
    ["preferred_structure", "Which relationship arrangement do you explicitly want?", "Monogamous|Consensually non-monogamous|Open to discussing arrangements|Not sure yet"],
    ["exclusivity_definition", "Which agreement best describes exclusivity for you?", "Romantic and sexual exclusivity|Romantic exclusivity with negotiated boundaries|A custom mutually agreed definition|I need to explore this"],
    ["commitment_expectations", "What would commitment most clearly ask of you?", "Shared long-term planning|Reliable day-to-day presence|Keeping explicit agreements|A definition we create together"],
    ["boundary_discussion", "When should a new couple talk about relationship boundaries?", "Before becoming involved|As interest becomes mutual|Before each relevant situation|At an early scheduled check-in"],
    ["acceptable_partner_structure", "Which partner arrangement could you genuinely accept?", "Only monogamous|Only consensually non-monogamous|Either with explicit agreement|I am undecided"],
    ["arrangement_certainty", "How fixed is your preferred relationship arrangement?", "A firm requirement|A strong preference|Open to discussion|Still learning what fits"],
  ],
  "rel.marriage": [
    ["marriage_intent", "Do you personally want to marry in a future partnership?", "Yes|Maybe|No|Undecided"],
    ["timeline", "If marriage is wanted, when would you hope to consider it?", "Within two years|In two to five years|Later than five years|No timeline"],
    ["ceremony_scale", "What size of wedding would feel comfortable to you?", "Legal ceremony only|A small gathering|A larger celebration|I have no preference"],
    ["ceremony_meaning", "What would a marriage ceremony primarily mean to you?", "A personal commitment|A gathering of loved ones|A cultural or religious practice|A legal step"],
    ["family_involvement", "How involved would you want families to be in wedding planning?", "Invite suggestions|Share planning within agreed limits|Keep decisions with the couple|Decide based on circumstances"],
    ["decision_independence", "Whose agreement should determine whether you marry?", "The couple alone|The couple after family consultation|Family approval is necessary for me|I have not decided"],
  ],
  "rel.children": [
    ["child_intent", "Do you want to raise children in your future?", "Yes|Possibly|No|Undecided"],
    ["child_timing", "If you choose parenthood, when might you want to begin?", "Within two years|In two to five years|Later|No timeline yet"],
    ["adoption_openness", "Would adoption be a route to parenthood you would consider?", "Yes|Maybe, after learning more|No|Not applicable to my plans"],
    ["caregiving_split", "If raising a child together, how would you want care divided?", "Roughly equal daily care|Different roles with comparable effort|Adapt to available time and needs|Discuss once circumstances are clearer"],
    ["parenting_approach", "How would you want to decide parenting rules with a partner?", "Agree on a common approach|Share principles and allow different styles|Seek advice together when needed|I have not explored this"],
    ["parenting_certainty", "How settled are your feelings about having children?", "A firm decision|A current leaning|Open to change|Too uncertain to say"],
  ],
};

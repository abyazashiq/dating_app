import type { AuthoredItem } from "@/src/modules/assessment/types";
export const homeBelonging: Record<string, readonly AuthoredItem[]> = {
  "world.culture": [
    ["language_comfort", "What language arrangement would make daily life together comfortable?", "A shared fluent language|A shared language we are learning|A multilingual home|Discuss the practical details"],
    ["cultural_attachment", "How much space would you want familiar cultural practices to have at home?", "A central place|A regular but flexible place|Selected practices only|Little planned place"],
    ["traditions", "How do you want to carry forward traditions you grew up with?", "Keep many|Choose a few meaningful ones|Create mostly new traditions|Decide as life unfolds"],
    ["intercultural_openness", "Could a partnership across different cultural backgrounds suit you?", "Yes|With ongoing conversation|With some shared household practices|I am still considering this"],
    ["continuity_priority", "What would you most want to pass on from your upbringing?", "Language or stories|Celebrations|Ways of caring for people|Nothing fixed in advance"],
    ["cultural_exchange", "How would you enjoy learning a partner's traditions?", "Participate regularly|Join selected occasions|Learn without an expectation to participate|Discuss each practice"],
  ],
  "world.home": [
    ["country_attachment", "Apart from work opportunities, how attached do you feel to living in your current country?", "Strongly attached|Somewhat attached|Open to making home elsewhere|My feelings are changing"],
    ["hometown_attachment", "What role does your hometown have in your future plans?", "Hope to live there|Visit regularly|An emotional connection without a location plan|Little current connection"],
    ["community_roots", "How important is putting down roots in a local community?", "A major priority|Something I would enjoy|Less important than mobility|Depends on where I settle"],
    ["civic_identity_importance", "How much does belonging to a place matter to your sense of home?", "A great deal|Somewhat|Less than close relationships|I am exploring what home means"],
    ["home_visit_need", "How often would visits to a place you call home matter to you?", "Monthly or more|Several times a year|Once a year|No regular need"],
    ["belonging_flexibility", "What would help a new place begin to feel like home?", "A familiar community|Shared routines|Time and local friendships|Keeping a connection to an old home"],
  ],
  "family.involvement": [
    ["visit_frequency", "What rhythm of family visits would you personally enjoy?", "Weekly or more|Monthly|A few times a year|Flexible with circumstances"],
    ["approval_importance", "How important is family approval of your relationship to you?", "Necessary for me|Very important but not decisive|Welcome but not required|Not a factor"],
    ["decision_influence", "What role should family advice play in your major life decisions?", "A substantial role|Consult but decide independently|Ask when relevant|Keep most decisions private"],
    ["eldercare", "What broad eldercare responsibility do you anticipate?", "Regular hands-on care|Financial or practical help|Possible care later|No known responsibility currently"],
    ["extended_family_time", "How much shared time with extended family would feel right?", "Frequent gatherings|Selected occasions|Occasional visits|Mostly independent contact"],
    ["family_boundaries", "How would you want to handle a family request that affects the couple?", "Agree privately before replying|Talk with everyone together|Each handles their family within agreed limits|Decide based on the request"],
  ],
  "family.living": [
    ["independent_home", "Would living in a home separate from relatives be important to you?", "A firm preference|Prefer it if feasible|Either arrangement could work|Prefer living with family"],
    ["parental_cohabitation", "Could sharing a home with a parent work for you?", "Yes|Temporarily|With private space and clear boundaries|No"],
    ["multigenerational_home", "How do you feel about a long-term multigenerational household?", "I would welcome it|Could consider it|Only for a defined care need|It would not suit me"],
    ["housing_plan", "What broad housing plan are you considering?", "Rent for flexibility|Work toward buying|Use an existing family home|No settled plan"],
    ["household_privacy", "In a shared household, what private space would you need?", "A separate living area|A private room and protected time|Clear boundaries rather than separate space|Discuss the actual home"],
    ["move_out_timeline", "If living with relatives now, is there a plan to move out?", "Within a year|In one to three years|Only when circumstances require|No current move-out plan"],
  ],
};

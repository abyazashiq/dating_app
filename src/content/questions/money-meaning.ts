import type { AuthoredItem } from "@/src/modules/assessment/types";
export const moneyMeaning: Record<string, readonly AuthoredItem[]> = {
  "money.spending": [
    ["saving_vs_spending", "After essentials are covered, where would spare money usually go?", "Mostly savings|A balance of saving and enjoying|Mostly current experiences or purchases|It varies with upcoming needs"],
    ["experience_priority", "A spare weekend budget could buy a memorable outing. How appealing is that?", "A regular priority|An occasional treat|Less appealing than other uses|Depends on the experience"],
    ["goods_priority", "What place do carefully chosen possessions have in your budget?", "I enjoy investing in them|Only when replacing something|Prefer spending elsewhere|It varies by item"],
    ["impulse_tolerance", "A partner makes an unplanned discretionary purchase. What arrangement could work?", "Independent choice within personal funds|Agree on a spending threshold|Discuss most purchases first|I need to clarify my limits"],
    ["budget_method", "Which way of keeping track of money suits you?", "Detailed categories|Broad limits|Automated saving then flexible spending|Review when needed"],
    ["lifestyle_expectation", "What kind of everyday lifestyle do you hope to sustain together?", "Simple and low-cost|Comfortable within a plan|Regular treats and travel|No fixed style yet"],
  ],
  "money.planning": [
    ["emergency_buffer_priority", "How important is building an emergency buffer before optional spending?", "First priority|Build it alongside enjoyment|Useful but not my first goal|Depends on current needs"],
    ["debt_tolerance", "What borrowing could you personally feel comfortable with?", "Avoid borrowing|Planned education or housing only|Other manageable borrowing too|Depends on repayment security"],
    ["investment_risk", "How would you approach risk in long-term savings?", "Prefer stability|A cautious mix|Accept larger fluctuations|I need more information"],
    ["future_saving_priority", "A future goal competes with a good present opportunity. What do you lean toward?", "Protect the future goal|Split resources|Take the present opportunity|Review the actual tradeoff"],
    ["plan_frequency", "How often would you want to review shared financial plans?", "Monthly|Quarterly|Yearly|At major changes"],
    ["uncertainty_tolerance", "How much financial unpredictability feels manageable in a shared life?", "Very little|Some with a buffer|Quite a bit with a fallback|Depends on obligations"],
  ],
  "money.independence": [
    ["separate_finances", "How would you prefer to organise your own money in a partnership?", "Mostly separate|Separate plus a shared pot|Mostly pooled|Decide later together"],
    ["joint_account_openness", "Would a joint account for agreed costs appeal to you?", "Yes|Only for limited expenses|No|I need to understand the arrangement"],
    ["sharing_method", "What starting point feels fair for shared expenses?", "Equal amounts|In proportion to resources|Different contributions including unpaid work|Agree expense by expense"],
    ["income_gap_acceptance", "Could a substantial income difference between partners work for you?", "Yes|With explicit expectations|Only if lifestyles remain manageable|I am unsure"],
    ["financial_transparency", "What financial information should partners share before major commitments?", "Full relevant obligations and plans|Shared costs and major liabilities|Only what affects joint decisions|Build disclosure gradually"],
    ["autonomy_priority", "How important is an amount each person can spend without consultation?", "Essential to me|Helpful|Not necessary if we agree|Depends on the budget"],
  ],
  "money.family": [
    ["parent_support", "What broad support for parents do you expect in your own future?", "Regular financial support|Occasional help|Mostly time or practical care|No anticipated support currently"],
    ["sibling_support", "Might supporting siblings be part of your responsibilities?", "Ongoing commitment|Possible short-term help|Only in an emergency|Not anticipated"],
    ["joint_family_obligations", "How should wider family costs enter a couple's planning?", "Include agreed commitments early|Keep them in personal budgets|Decide each request together|No current expectation"],
    ["parental_aid_acceptance", "Would you accept financial help from parents as a couple?", "Yes, with clear terms|Only as a gift without conditions|Only in an emergency|Prefer not to"],
    ["obligation_boundaries", "A new family request stretches your budget. What boundary would you want?", "An agreed support limit|A time-limited arrangement|Review each request|Keep support decisions separate"],
    ["negotiation_process", "How would you want to discuss competing family financial needs?", "Plan together in advance|Bring each new need to a conversation|Keep personal commitments independent|Use agreed categories and limits"],
  ],
  "home.labour": [
    ["chore_split", "What starting arrangement would you prefer for household tasks?", "Equal time and effort|Divide by preference and capacity|Rotate responsibilities|Reassess week by week"],
    ["cleanliness_preference", "What home condition lets you relax most easily?", "Consistently tidy|Clean with some visible clutter|Flexible until a regular reset|Different standards in different spaces"],
    ["outsource_openness", "If affordable, would paying for household help fit your plans?", "Yes|For selected tasks|Only during busy periods|Prefer to do tasks ourselves"],
    ["caregiving_split", "When someone at home needs extra care, how should partners share it?", "Comparable effort|Adjust around capacity|Take turns over time|Discuss the particular need"],
    ["household_planning", "Who should keep track of supplies, appointments and household follow-through?", "Share the planning as well as doing|Own separate areas end to end|One plans with explicit agreement|Use a shared system and review"],
    ["decision_authority", "How should decisions about a shared home be made?", "Joint agreement on major choices|Each leads in agreed areas|Discuss when either feels affected|A different arrangement to negotiate"],
  ],
};

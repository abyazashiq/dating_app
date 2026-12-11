# Feature-to-question coverage · version-aware typed assessment

Current inventory: 240 features; 244 current questions; 263 question versions.

Observed with `npx tsx src/modules/assessment/validate.ts`: **240 exact master keys,
40 dimensions, eight macrodomains, 244 current questions, 240 covered features,
eight chapters**. The original 240 direct question IDs equal their full feature IDs
(`namespace.suffix`). Three additional explicit multi-evidence moments are listed
below. Each cell below
therefore names both a registry entry and its direct elicitation question.
The validator compares all IDs against the unchanged master table, checks chapter
floors, option references, direct-only effects and prerequisite cycles.

| Chapter | Questions | Master floor |
|---|---:|---:|
| What you're looking for | 30 | 16 |
| The life you imagine | 36 | 20 |
| Money and meaning | 30 | 16 |
| When life gets complicated | 42 | 18 |
| Home and belonging | 24 | 15 |
| Your everyday world | 45 | 15 |
| What matters to you | 24 | 12 |
| The adventures ahead | 13 | 8 |

## Typed versions and compatibility

All 243 earlier question definitions remain available unchanged. Nineteen direct
questions now have v2 structured controls; registry metadata for those features is
v3 (other metadata remains v2). `allQuestionVersions` has 263 definitions;
`questions` has 244 current IDs, including one new original leisure ranking moment.
V1 options remain categorical facts, never coerced into typed values.

| Current typed format | Exact feature/question IDs |
|---|---|
| Multi-select set | `life.leisure.interest_set`, `practical.time.meeting_availability`, `practical.time.contact_windows`, `geo.mobility.relocation_conditions`, `practical.region.accessible_meeting_needs`, `geo.mobility.country_set`, `geo.mobility.city_set`, `practical.region.acceptable_meeting_regions` |
| Numeric range | `career.balance.weekly_hours_band` (hours/week, 0–100), `practical.region.travel_limit` (one-way minutes, 0–360) |
| Date window / duration | `rel.marriage.timeline`, `rel.children.child_timing`, `career.education.study_timeline`, `geo.distance.max_duration` (months), `practical.future.plan_review_date` |
| Five-step spectrum | `rel.intent.commitment_desire`, `rel.intent.intent_certainty`, `interact.growth.novelty_openness` |
| Allowlisted conditional agreement | `geo.distance.reunion_plan` |
| Accessible tap-order/up-down ranking | `moment.leisure-priorities` → `life.leisure.interest_set`; ordered IDs retained in response; no inferred importance or acceptance |

Sets contain controlled strings; ranges contain numeric min/max; timeline dates
are ISO calendar dates. Open/unknown windows do not imply unlimited acceptance.
Geographic scope bands remain contextual descriptions, not invented country/city
IDs: primary's identity/preferences remain the geographic feasibility authority.
No unchanged categorical feature acquires ordinal option-index distances.

Every feature still has its direct ID in the table below. Independent reflection
controls explicitly elicit importance, flexibility, certainty and directed partner
acceptance; none is an incidental question effect. Conditional acceptance only
allows `set_overlap`, `range_overlap`, `timeline_overlap` with validated arguments.

## Macrodomains and supplemental moments

| Domain | Readable label | Namespaces |
|---|---|---|
| A | Relationship direction | rel |
| B | Values and worldview | world |
| C | Work, learning and location | career, geo |
| D | Money and household life | money, home |
| E | Communication and connection | interact |
| F | Family and social life | family, social |
| G | Everyday rhythms and exploration | life |
| H | Practical feasibility | practical |

Registry metadata is version 2 to preserve immutable v1 definitions. Original
question definitions and response compatibility are unchanged. Ordinary soft
comparison is allowed for selected routine, leisure, social, communication,
conflict, growth, household-task, work-schedule/study, distance and availability
preferences. Money, family obligations, intimacy, personal boundaries, beliefs and
access needs remain personal/restricted. Self-declared belief and access needs are
context-only, never desirability scores. Ordinary does not mean public.

| Additional authored question | Direct, explicitly named hypothetical observations |
|---|---|
| moment.weekend-invitation | life.routine.planning_style; life.exploration.spontaneity |
| moment.friends-for-dinner | social.energy.group_size; social.energy.hosting_preference |
| moment.busy-day-contact | interact.communication.contact_frequency; practical.time.contact_windows |

These options explicitly state both preferences, use half-weight and preserve
hypothetical context. They never infer acceptance, importance, flexibility,
identity or intimate information. Disagreement with a different context requires
clarification; confirmation/correction takes precedence. Scenario cards and a
two-plan tradeoff use long, single-column answer layouts.

## Complete mapping

| Namespace | Feature suffixes = direct question suffixes |
|---|---|
| rel.intent | objective, commitment_desire, desired_duration, marriage_openness, companionship_priority, intent_certainty |
| rel.pace | meeting_pace, disclosure_pace, exclusivity_timing, milestone_timing, ambiguity_tolerance, relationship_checkins |
| rel.structure | preferred_structure, exclusivity_definition, commitment_expectations, boundary_discussion, acceptable_partner_structure, arrangement_certainty |
| rel.marriage | marriage_intent, timeline, ceremony_scale, ceremony_meaning, family_involvement, decision_independence |
| rel.children | child_intent, child_timing, adoption_openness, caregiving_split, parenting_approach, parenting_certainty |
| world.politics | economic_issue_positions, social_issue_positions, civic_participation, discussion_frequency, disagreement_acceptance, issue_importance |
| world.belief | self_declared_belief, observance, household_practices, interbelief_acceptance, conversion_expectation, celebration_preferences |
| world.ethics | truthfulness_expectation, fairness_norm, accountability, generosity_priority, loyalty_definition, moral_context |
| world.social | equality_expectations, decision_power, personal_freedoms, community_duty, diversity_acceptance, public_expression |
| world.culture | language_comfort, cultural_attachment, traditions, intercultural_openness, continuity_priority, cultural_exchange |
| world.home | country_attachment, hometown_attachment, community_roots, civic_identity_importance, home_visit_need, belonging_flexibility |
| career.ambition | advancement_priority, career_identity, income_growth_goal, leadership_interest, entrepreneurship_interest, risk_appetite |
| career.balance | weekly_hours_band, overtime_tolerance, weekend_work, travel_frequency, protected_time, schedule_predictability |
| career.education | further_study_intent, study_timeline, exam_preparation, career_switch_intent, learning_priority, education_location |
| geo.mobility | country_set, city_set, temporary_relocation, permanent_relocation, mobility_frequency, relocation_conditions |
| geo.distance | distance_acceptance, max_duration, visit_frequency, travel_budget_band, remote_contact_preference, reunion_plan |
| career.dual | dual_career_priority, partner_relocation, career_break_acceptance, support_transition, sacrifice_expectation, decision_process |
| money.spending | saving_vs_spending, experience_priority, goods_priority, impulse_tolerance, budget_method, lifestyle_expectation |
| money.planning | emergency_buffer_priority, debt_tolerance, investment_risk, future_saving_priority, plan_frequency, uncertainty_tolerance |
| money.independence | separate_finances, joint_account_openness, sharing_method, income_gap_acceptance, financial_transparency, autonomy_priority |
| money.family | parent_support, sibling_support, joint_family_obligations, parental_aid_acceptance, obligation_boundaries, negotiation_process |
| home.labour | chore_split, cleanliness_preference, outsource_openness, caregiving_split, household_planning, decision_authority |
| interact.communication | directness, contact_frequency, reply_expectation, difficult_topic_comfort, listening_preference, communication_medium |
| interact.conflict | repair_timing, time_to_process, disagreement_style, apology_preference, feedback_response, collaborative_resolution |
| interact.support | reassurance_need, listening_vs_solutions, stress_response, vulnerability_comfort, support_availability, help_seeking |
| interact.autonomy | alone_time, solo_activities, privacy_expectation, separate_friendships, independent_decisions, shared_time_balance |
| interact.trust | device_privacy, jealousy_discussion, disclosure_expectation, friendship_boundaries, trust_building_pace, boundary_enforcement |
| interact.affection | verbal_affection, physical_affection_comfort, quality_time, appreciation_style, intimacy_expectations, consent_discussion |
| interact.growth | opinion_revision, novelty_openness, feedback_acceptance, priority_revision, learning_together, negotiation_willingness |
| family.involvement | visit_frequency, approval_importance, decision_influence, eldercare, extended_family_time, family_boundaries |
| family.living | independent_home, parental_cohabitation, multigenerational_home, housing_plan, household_privacy, move_out_timeline |
| social.energy | group_size, gathering_frequency, quiet_time, social_recovery, hosting_preference, nightlife_preference |
| social.friendships | friendship_maintenance, shared_group_preference, independent_groups, friend_commitments, social_integration, friend_boundaries |
| life.routine | sleep_schedule, punctuality, meal_schedule, planning_style, routine_flexibility, weekend_pattern |
| life.habits | smoking_preference, alcohol_preference, exercise_routine, dietary_preference, shared_routine, partner_habit_acceptance |
| life.leisure | interest_set, entertainment_preference, travel_style, sports_interest, creative_interest, outdoor_interest |
| life.exploration | novelty_preference, spontaneity, comfort_with_routine, partner_interest_openness, adventure_level, new_experience_frequency |
| practical.time | meeting_availability, study_commitments, work_commitments, relationship_bandwidth, schedule_change, contact_windows |
| practical.region | current_city, acceptable_meeting_regions, travel_limit, transport_constraints, accessible_meeting_needs, feasible_schedule_overlap |
| practical.future | job_offer_certainty, study_plan_certainty, family_plan_uncertainty, anticipated_obligations, contingency_preference, plan_review_date |

## Applicability and independent controls

- Nine child nodes depend on direct marriage/parenthood/distance/study answers.
  Parent edits deactivate dependent response evidence and corrections, preserving
  unrelated answers. Restoring the branch revalidates prior answers.
- Belief, public-issue, touch/intimacy, access and smoking/alcohol disclosures require
  an explicit optional topic permission. Withdrawal deletes raw restricted history.
- Every feature has independent direct controls for importance, own flexibility,
  acceptable partner positions, certainty, non-negotiable and visibility, through
  the reflection editor. None is guessed from a value choice.
- The initial recommended path contains 18 non-restricted moments across seven
  macrodomains. Tests demonstrate readiness after explicit essential confirmations,
  without any optional sensitive answers. Optional permission without an answer
  does not lower the readiness result.
- Legacy versions preserve categorical bands. Current selected questions have
  actual typed sets, numeric/date/duration intervals, ranking and conditional
  controls. Geographic sets persist ISO country/curated city codes with readable
  labels; the finite list can be skipped. They do not silently change identity's
  separately declared hard region preferences.
- Coverage is a content-mapping observation, not evidence that live persistence,
  cultural review by humans, matching accuracy or database migrations have passed.

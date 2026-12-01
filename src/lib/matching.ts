import { GuideCandidate, Milestone, MoveProfile, PlanBaseline, Profile } from '../types';

/**
 * Standard move-line format from one single function across the entire app.
 */
export function formatMoveLine(
  fromRole: string,
  toRole: string,
  wentBack: boolean = false,
  fromField?: string,
  yearsSinceMove?: number | null
): string {
  const cleanFrom = (fromRole || '').trim();
  const cleanTo = (toRole || '').trim();
  const fieldPart =
    fromField &&
    fromField.trim() &&
    !cleanFrom.toLowerCase().includes(fromField.trim().toLowerCase())
      ? `${cleanFrom}, ${fromField.trim().toLowerCase()}`
      : cleanFrom;

  let base = `${fieldPart} → ${cleanTo}`;
  if (wentBack) {
    base = `${cleanFrom} → ${cleanTo} → back to ${cleanFrom.toLowerCase()}`;
  }
  if (yearsSinceMove && yearsSinceMove > 0) {
    return `${base} · switched ${yearsSinceMove} ${yearsSinceMove === 1 ? 'year' : 'years'} ago`;
  }
  return base;
}

export function isNewGuide(profile: Pick<Profile, 'ratings_count'>): boolean {
  return (profile.ratings_count ?? 0) < 3;
}

export function calculateCurrentWeek(startDateIso: string, nowMs: number = Date.now()): number {
  const parsed = new Date(startDateIso).getTime();
  if (Number.isNaN(parsed)) return 1;
  const diffMs = Math.max(0, nowMs - parsed);
  const weeksElapsed = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
  return Math.min(4, Math.max(1, weeksElapsed + 1));
}

// Canonical role normalization across all 7 pilot moves
export function normalizeRole(role: string): string {
  const lower = (role || '').toLowerCase().trim();
  if (
    lower.includes('investment bank') ||
    lower.includes('m&a') ||
    lower.includes('corporate finance') ||
    lower.includes('valuation') ||
    lower === 'ib'
  ) {
    return 'investment banking';
  }
  if (
    lower.includes('law') ||
    lower.includes('legal') ||
    lower.includes('llb') ||
    lower.includes('clat') ||
    lower.includes('litigation') ||
    lower.includes('advocate')
  ) {
    return 'law';
  }
  if (
    lower.includes('psychology') ||
    lower.includes('counsellor') ||
    lower.includes('counselor') ||
    lower.includes('therapist') ||
    lower.includes('clinical')
  ) {
    return 'psychology';
  }
  if (
    lower.includes('learning and development') ||
    lower.includes('l&d') ||
    lower.includes('instructional design') ||
    lower.includes('learning experience') ||
    lower.includes('corporate training')
  ) {
    return 'learning and development';
  }
  if (
    lower.includes('teacher') ||
    lower.includes('teaching') ||
    lower.includes('educator') ||
    lower.includes('school') ||
    lower.includes('curriculum')
  ) {
    return 'teaching';
  }
  if (
    lower.includes('mechanical') ||
    lower.includes('plant engineer') ||
    lower.includes('design engineer') ||
    lower.includes('manufacturing') ||
    lower.includes('automotive')
  ) {
    return 'mechanical engineering';
  }
  if (
    lower.includes('data analyst') ||
    lower.includes('data analytics') ||
    lower.includes('business analyst') ||
    lower.includes('analytics') ||
    lower.includes('bi')
  ) {
    return 'data analytics';
  }
  if (
    lower.includes('product manager') ||
    lower === 'pm' ||
    lower.includes('associate pm') ||
    lower.includes('apm') ||
    lower.includes('technical product')
  ) {
    return 'product manager';
  }
  if (
    lower.includes('software') ||
    lower.includes('engineer') ||
    lower === 'swe' ||
    lower.includes('developer') ||
    lower.includes('frontend') ||
    lower.includes('backend')
  ) {
    return 'software engineer';
  }
  if (
    lower.includes('product design') ||
    lower.includes('ux') ||
    lower.includes('ui/ux') ||
    lower === 'designer'
  ) {
    return 'product designer';
  }
  if (
    lower.includes('sales') ||
    lower.includes('account executive') ||
    lower.includes('bdr') ||
    lower.includes('business development')
  ) {
    return 'sales';
  }
  if (
    lower.includes('marketing') ||
    lower.includes('brand') ||
    lower.includes('performance') ||
    lower.includes('growth')
  ) {
    return 'marketing';
  }
  if (
    lower.includes('operations') ||
    lower.includes('strategy') ||
    lower.includes('ops') ||
    lower.includes('customer success') ||
    lower.includes('consulting') ||
    lower.includes('consultant')
  ) {
    return 'operations';
  }
  return lower;
}

export function calculateMatchScore(
  changer: MoveProfile,
  guide: MoveProfile,
  changerCity: string = '',
  guideCity: string = '',
  guideGender?: 'Female' | 'Male' | 'Non-binary'
): { score: number; diffNotes: string[]; defaultReason: string } {
  const normChangerFrom = normalizeRole(changer.from_role);
  const normChangerTo = normalizeRole(changer.to_role);
  const normGuideFrom = normalizeRole(guide.from_role);
  const normGuideTo = normalizeRole(guide.to_role);

  // 1. Role & Field Move similarity (0.45)
  let moveSimilarity = 0;
  if (normChangerFrom === normGuideFrom && normChangerTo === normGuideTo) {
    moveSimilarity = 1.0;
  } else if (normChangerTo === normGuideTo) {
    moveSimilarity = 0.72;
  } else if (normChangerFrom === normGuideFrom) {
    moveSimilarity = 0.35;
  } else {
    moveSimilarity = 0.1;
  }

  if (
    changer.from_field &&
    guide.from_field &&
    changer.from_field.toLowerCase().trim() === guide.from_field.toLowerCase().trim()
  ) {
    moveSimilarity = Math.min(1.0, moveSimilarity + 0.12);
  }

  // 2. Starting point & experience (0.20)
  const yearsDiff = Math.abs((changer.years_experience || 0) - (guide.years_experience || 0));
  const startingPoint = 1 - Math.min(yearsDiff, 10) / 10;

  // 3. Constraints & priority overlap (0.15)
  let totalConstraintsChecks = 0;
  let constraintsMatches = 0;

  if (changer.dependants && guide.dependants) {
    totalConstraintsChecks += 1;
    if (changer.dependants.toLowerCase() === guide.dependants.toLowerCase()) {
      constraintsMatches += 1;
    }
  }

  if (changer.priority && guide.priority) {
    totalConstraintsChecks += 1;
    const sPrio = changer.priority.toLowerCase().split('(')[0].trim();
    const gPrio = guide.priority.toLowerCase().split('(')[0].trim();
    if (sPrio === gPrio || changer.priority.toLowerCase().includes(gPrio)) {
      constraintsMatches += 1;
    }
  }

  const constraintsOverlap =
    totalConstraintsChecks > 0 ? constraintsMatches / totalConstraintsChecks : 0.6;

  // 4. Same city or remote (0.10)
  const isCityMatch =
    Boolean(changerCity && guideCity) &&
    (changerCity.toLowerCase() === guideCity.toLowerCase() ||
      changerCity.toLowerCase().includes('remote') ||
      guideCity.toLowerCase().includes('remote'));
  const sameCityOrRemote = isCityMatch ? 1.0 : 0.35;

  // 5. Availability overlap (0.10)
  const normalizeSlot = (s: string) => s.toLowerCase().split('(')[0].trim();
  const sAvail = new Set((changer.availability || []).map(normalizeSlot));
  const gAvail = new Set((guide.availability || []).map(normalizeSlot));
  const sharedAvail = [...sAvail].filter((a) => gAvail.has(a));
  const availabilityOverlap =
    sAvail.size === 0 || gAvail.size === 0 ? 0.6 : sharedAvail.length / Math.max(sAvail.size, 1);

  let rawScore =
    0.45 * moveSimilarity +
    0.20 * startingPoint +
    0.15 * constraintsOverlap +
    0.10 * sameCityOrRemote +
    0.10 * availabilityOverlap;

  if (
    changer.preferred_guide_gender &&
    changer.preferred_guide_gender !== 'No preference' &&
    guideGender
  ) {
    if (changer.preferred_guide_gender === guideGender) {
      rawScore = Math.min(1.0, rawScore + 0.08);
    } else {
      rawScore = Math.max(0, rawScore - 0.15);
    }
  }

  const score = Math.round(rawScore * 100) / 100;

  const diffNotes: string[] = [];
  if (normChangerFrom !== normGuideFrom) {
    diffNotes.push(`Moved from ${guide.from_role} rather than ${changer.from_role}`);
  }
  if (yearsDiff > 3) {
    diffNotes.push(
      `${guide.years_experience} years prior experience vs your ${changer.years_experience}`
    );
  }

  let defaultReason = '';
  if (guide.went_back) {
    defaultReason = `Both moved from ${changer.from_role} into ${guide.to_role}; later returned to ${guide.from_role}.`;
  } else if (normChangerFrom === normGuideFrom && normChangerTo === normGuideTo) {
    defaultReason = `Both moved from ${guide.from_role} into ${guide.to_role} with similar experience.`;
  } else if (normChangerTo === normGuideTo) {
    defaultReason = `Both navigated moving into ${guide.to_role} with overlapping schedule and goals.`;
  } else {
    defaultReason = `Shared background in ${guide.from_role} and similar career constraints.`;
  }

  const words = defaultReason.split(/\s+/);
  if (words.length > 19) {
    defaultReason = words.slice(0, 19).join(' ') + '.';
  }

  return { score, diffNotes, defaultReason };
}

export function rankGuides(
  changer: MoveProfile,
  changerCity: string,
  guidePool: { profile: Profile; move_profile: MoveProfile; active_switchers_count?: number }[],
  options?: {
    includeDemoProfiles?: boolean;
    excludeGuideIds?: string[];
    maxResults?: number;
  }
): {
  matches: GuideCandidate[];
  isNoMatch: boolean;
  closestGuides: GuideCandidate[];
} {
  const maxResults = Math.min(5, Math.max(3, options?.maxResults ?? 5));
  const excludeSet = new Set(options?.excludeGuideIds || []);
  const includeDemos = options?.includeDemoProfiles !== false;

  const eligible = guidePool.filter((g) => {
    if (excludeSet.has(g.profile.id)) return false;
    const isApproved =
      g.profile.verified !== false &&
      g.profile.status === 'active' &&
      (!g.profile.application_status || g.profile.application_status === 'approved');
    if (!isApproved) return false;

    if (!includeDemos && g.profile.is_sample) {
      return false;
    }

    const activeChangersCount = g.active_switchers_count ?? 0;
    const yearsSince = g.move_profile.years_since_move ?? 2;
    return activeChangersCount < 2 && yearsSince >= 1 && yearsSince <= 5;
  });

  let poolToScore = eligible;
  if (
    changer.preferred_guide_gender &&
    changer.preferred_guide_gender !== 'No preference'
  ) {
    const genderFiltered = eligible.filter(
      (g) => g.profile.gender === changer.preferred_guide_gender
    );
    if (genderFiltered.length > 0) {
      poolToScore = genderFiltered;
    }
  }

  const normTarget = normalizeRole(changer.to_role);

  const scored: GuideCandidate[] = poolToScore.map((g) => {
    const { score, diffNotes, defaultReason } = calculateMatchScore(
      changer,
      g.move_profile,
      changerCity,
      g.profile.city,
      g.profile.gender
    );

    return {
      profile: g.profile,
      move_profile: g.move_profile,
      score,
      match_reason: defaultReason,
      move_line: formatMoveLine(
        g.move_profile.from_role,
        g.move_profile.to_role,
        g.move_profile.went_back,
        g.move_profile.from_field,
        g.move_profile.years_since_move
      ),
      diffNotes,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.profile.rating_avg ?? 4.8) - (a.profile.rating_avg ?? 4.8);
  });

  const knownTargets = [
    'product manager',
    'software engineer',
    'product designer',
    'sales',
    'data analytics',
    'operations',
    'marketing',
    'investment banking',
    'law',
    'learning and development',
  ];
  const isKnownOrMatchedTarget =
    knownTargets.some((k) => normTarget.includes(k)) ||
    scored.some((c) => normalizeRole(c.move_profile.to_role) === normTarget);

  if (!isKnownOrMatchedTarget) {
    return {
      matches: [],
      isNoMatch: true,
      closestGuides: scored.slice(0, 2),
    };
  }

  // Prefer guides matching the target field first
  const targetMatched = scored.filter(
    (s) => normalizeRole(s.move_profile.to_role) === normTarget && s.score >= 0.45
  );
  const qualified = targetMatched.length > 0 ? targetMatched : scored.filter((s) => s.score >= 0.5);

  if (qualified.length === 0) {
    return {
      matches: [],
      isNoMatch: true,
      closestGuides: scored.slice(0, 2),
    };
  }

  const selected: GuideCandidate[] = [];
  let newGuideIncluded = false;

  for (const candidate of qualified) {
    if (selected.length >= maxResults) break;
    const candidateIsNew = isNewGuide(candidate.profile);
    if (candidateIsNew) {
      if (newGuideIncluded) continue;
      newGuideIncluded = true;
    }
    selected.push(candidate);
  }

  return {
    matches: selected.slice(0, 5),
    isNoMatch: selected.length === 0,
    closestGuides: scored.slice(0, 2),
  };
}

/**
 * Drafts move-specific personal milestones across the 4-week pilot,
 * covering Marketing -> Investment Banking, Psychology -> Law, Teaching -> L&D,
 * Mechanical Engineering -> Data Analytics, and Product moves.
 */
export function draftPersonalMilestones(
  moveProfile: MoveProfile,
  options?: { triedSoFar?: string; cvText?: string }
): Milestone[] {
  const normFrom = normalizeRole(moveProfile.from_role);
  const normTo = normalizeRole(moveProfile.to_role);
  const nowIso = new Date().toISOString();

  // 1. Marketing -> Investment Banking
  if (normTo === 'investment banking') {
    return [
      {
        id: 'ms-ib-1',
        week: 1,
        title: 'Finish a financial modelling & accounting foundations course',
        description:
          'Complete 3-statement modelling fundamentals and map marketing unit-economics metrics to financial statements.',
        completed: false,
        guide_note: 'Focus on 3-statement linkages and EV/EBITDA intuition before Week 2.',
        status_history: [{ status: 'Planned for Week 1', changed_at: nowIso }],
      },
      {
        id: 'ms-ib-2',
        week: 2,
        title: 'Reframe marketing growth & CAC/LTV experience into finance CV bullets',
        description:
          'Format CV in strict investment banking deal/analytical style highlighting revenue & budget ownership.',
        completed: false,
        guide_note: 'Quantify media spend, cohort ROI, and M&A/commercial exposure.',
        status_history: [{ status: 'Planned for Week 2', changed_at: nowIso }],
      },
      {
        id: 'ms-ib-3',
        week: 3,
        title: 'Build two valuation case studies (DCF & comparable companies)',
        description:
          'Prepare one consumer/brand valuation model and pitch deck ready to walk through in interviews.',
        completed: false,
        guide_note: 'Pick a listed consumer brand you know from marketing.',
        status_history: [{ status: 'Planned for Week 3', changed_at: nowIso }],
      },
      {
        id: 'ms-ib-4',
        week: 4,
        title: 'Get 3 referrals from bankers & complete technical mock interview',
        description:
          'Speak with boutique and mid-market IB analysts/associates and drill valuation technicals.',
        completed: false,
        guide_note: 'We will run a live 30-min technical + "Why IB from Marketing?" mock.',
        status_history: [{ status: 'Planned for Week 4', changed_at: nowIso }],
      },
    ];
  }

  // 2. Psychology -> Law
  if (normTo === 'law') {
    return [
      {
        id: 'ms-law-1',
        week: 1,
        title: 'Choose a route: CLAT or 3-year LLB & map admissions dates',
        description:
          'Compare 3-year LLB programmes (NLS, DU, GLC, Jindal) vs CLAT timelines alongside your psychology background.',
        completed: false,
        guide_note: 'Your counselling & behavioural training is strong for family, criminal, and workplace law.',
        status_history: [{ status: 'Planned for Week 1', changed_at: nowIso }],
      },
      {
        id: 'ms-law-2',
        week: 2,
        title: 'Complete legal reasoning & reading comprehension diagnostic prep',
        description:
          'Master principle-fact application questions and build a weekly reading & current-affairs schedule.',
        completed: false,
        guide_note: 'Aim for 25 timed legal reasoning passages this week.',
        status_history: [{ status: 'Planned for Week 2', changed_at: nowIso }],
      },
      {
        id: 'ms-law-3',
        week: 3,
        title: 'Take a mock test under timed exam conditions',
        description:
          'Sit a full-length 3-year LLB / CLAT mock paper and review section-by-section accuracy with your Career Guide.',
        completed: false,
        guide_note: 'Bring your section breakdown to our Week 3 call.',
        status_history: [{ status: 'Planned for Week 3', changed_at: nowIso }],
      },
      {
        id: 'ms-law-4',
        week: 4,
        title: 'Speak to two practising lawyers & finalise law school shortlist',
        description:
          'Conduct two informational chats across litigation and corporate/policy law to anchor your statement of purpose.',
        completed: false,
        guide_note: 'Prepare 4 concrete questions about first-year chambers and internships.',
        status_history: [{ status: 'Planned for Week 4', changed_at: nowIso }],
      },
    ];
  }

  // 3. Teaching -> Learning and Development
  if (normTo === 'learning and development') {
    return [
      {
        id: 'ms-ld-1',
        week: 1,
        title: 'Translate classroom curriculum & facilitation skills to corporate L&D',
        description:
          'Audit adult learning frameworks (ADDIE, Kirkpatrick) and rewrite school jargon into corporate capability terms.',
        completed: false,
        guide_note: 'Replace "lesson plans & students" with "learning journeys & stakeholder cohorts".',
        status_history: [{ status: 'Planned for Week 1', changed_at: nowIso }],
      },
      {
        id: 'ms-ld-2',
        week: 2,
        title: 'Build 1 corporate instructional design storyboard & e-learning sample',
        description:
          'Design a 15-minute manager onboarding or sales enablement module with measurable business outcomes.',
        completed: false,
        guide_note: 'Keep the storyboard focused on a real workplace behaviour change.',
        status_history: [{ status: 'Planned for Week 2', changed_at: nowIso }],
      },
      {
        id: 'ms-ld-3',
        week: 3,
        title: 'Reframe CV & LinkedIn portfolio for L&D and Instructional Design roles',
        description:
          'Highlight learner completion rates, assessment improvements, and multi-cohort facilitation.',
        completed: false,
        guide_note: 'Link your sample storyboard directly in your CV header.',
        status_history: [{ status: 'Planned for Week 3', changed_at: nowIso }],
      },
      {
        id: 'ms-ld-4',
        week: 4,
        title: 'Speak with 3 corporate L&D leads & run mock portfolio walkthrough',
        description:
          'Practice presenting your instructional design trade-offs in a 30-minute hiring manager mock.',
        completed: false,
        guide_note: 'Focus on how you measure post-training business impact.',
        status_history: [{ status: 'Planned for Week 4', changed_at: nowIso }],
      },
    ];
  }

  // 4. Mechanical Engineering -> Data Analytics
  if (normTo === 'data analytics' && normFrom === 'mechanical engineering') {
    return [
      {
        id: 'ms-da-1',
        week: 1,
        title: 'Complete SQL joins, window functions & Python data cleaning drills',
        description:
          'Leverage your quantitative engineering foundation on structured SQL and Exploratory Data Analysis datasets.',
        completed: false,
        guide_note: 'Your root-cause analysis experience in engineering maps directly to exploratory analytics.',
        status_history: [{ status: 'Planned for Week 1', changed_at: nowIso }],
      },
      {
        id: 'ms-da-2',
        week: 2,
        title: 'Build 2 operations / supply-chain BI dashboards & SQL case studies',
        description:
          'Publish an interactive Power BI / Tableau dashboard analysing plant downtime, defect rates, or logistics cost.',
        completed: false,
        guide_note: 'Lead with business cost saved, not just chart types.',
        status_history: [{ status: 'Planned for Week 2', changed_at: nowIso }],
      },
      {
        id: 'ms-da-3',
        week: 3,
        title: 'Reframe mechanical engineering CV around data-driven process impact',
        description:
          'Translate Six Sigma, CAD/telemetry data, and throughput optimisation into Data Analyst resume bullets.',
        completed: false,
        guide_note: 'Highlight dataset sizes and automated reporting you built on the floor.',
        status_history: [{ status: 'Planned for Week 3', changed_at: nowIso }],
      },
      {
        id: 'ms-da-4',
        week: 4,
        title: 'Run live SQL & business analytics mock interview with Career Guide',
        description:
          'Practice live query writing and structured metric-drop root-cause questions.',
        completed: false,
        guide_note: 'We will do 15 mins live SQL + 15 mins metric investigation.',
        status_history: [{ status: 'Planned for Week 4', changed_at: nowIso }],
      },
    ];
  }

  // 5. Default / Product & Tech transitions
  const combinedHistory = [
    ...(moveProfile.already_done || []),
    options?.triedSoFar || '',
    moveProfile.story || '',
  ]
    .join(' ')
    .toLowerCase();

  const cvAlreadyRewritten =
    combinedHistory.includes('cv rewritten') ||
    combinedHistory.includes('rewrote cv') ||
    combinedHistory.includes('rewritten my cv') ||
    combinedHistory.includes('updated cv') ||
    combinedHistory.includes('rewrote resume');

  const targetRole = moveProfile.to_role || 'Product Manager';
  const fromRole = moveProfile.from_role || 'current role';

  return [
    {
      id: 'ms-1',
      week: 1,
      title: `Validate target ${targetRole} roles & map transferable strengths from ${fromRole}`,
      description: 'Align with your Career Guide on target company stages and 4-week baseline plan.',
      completed: false,
      guide_note: 'Bring 5 job descriptions that excite you to our Week 1 call.',
      status_history: [{ status: 'Planned for Week 1', changed_at: nowIso }],
    },
    cvAlreadyRewritten
      ? {
          id: 'ms-2-alt',
          week: 2,
          title: `Shortlist 15 high-fit companies hiring ${targetRole}s with domain overlap`,
          description: 'Focus outreach on teams where your prior industry context is an advantage.',
          completed: false,
          guide_note: 'Prioritise Series B–D teams building in your prior domain.',
          status_history: [{ status: 'Planned for Week 2', changed_at: nowIso }],
        }
      : {
          id: 'ms-2',
          week: 2,
          title: `Reframe CV & LinkedIn narrative for ${targetRole} hiring managers`,
          description: `Translate ${fromRole} achievements into ${targetRole} outcomes and metrics.`,
          completed: false,
          guide_note: 'Focus every bullet on customer problem, decision made, and measurable outcome.',
          status_history: [{ status: 'Planned for Week 2', changed_at: nowIso }],
        },
    {
      id: 'ms-3',
      week: 3,
      title: `Complete 1 practical ${targetRole} case study & send 5 warm outreach notes`,
      description: 'Build tangible proof-of-work to share in warm outreach and interviews.',
      completed: false,
      guide_note: 'Keep the teardown concise (2 pages max) emphasizing trade-offs.',
      status_history: [{ status: 'Planned for Week 3', changed_at: nowIso }],
    },
    {
      id: 'ms-4',
      week: 4,
      title: `Mock interview & live ${targetRole} story drill with your Career Guide`,
      description: 'Practice behavioural storytelling, structured problem solving, and Month 2 plan.',
      completed: false,
      guide_note: 'We will simulate a real 30-minute hiring manager screen.',
      status_history: [{ status: 'Planned for Week 4', changed_at: nowIso }],
    },
  ];
}

export function createDefaultBaseline(milestones: Milestone[], week = 1): PlanBaseline {
  return {
    finalised_at: new Date().toISOString(),
    finalised_in_week: week,
    milestone_target_weeks: milestones.map((m) => Math.min(4, Math.max(1, m.week || 1))),
    planned_goals_per_week: { 1: 2, 2: 2, 3: 2, 4: 2 },
  };
}

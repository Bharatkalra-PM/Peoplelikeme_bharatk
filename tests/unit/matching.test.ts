import assert from 'node:assert/strict';
import {
  calculateMatchScore,
  rankGuides,
  calculateCurrentWeek,
  draftPersonalMilestones,
  isNewGuide,
} from '../../src/lib/matching';
import { computePlanProgress } from '../../src/components/PlannedVsActualChart';
import { SEED_GUIDES, NON_PRODUCT_DEMO_GUIDES, DEMO_LAW_CHANGER } from '../../src/data/seedData';
import { MoveProfile } from '../../src/types';

function runUnitTests() {
  console.log('Running People Like Me v2 Unit Tests...');

  // 1. Test Matching Score Calculation (Sales -> PM)
  const varunMove: MoveProfile = {
    user_id: 'switcher-varun',
    from_role: 'Regional Sales Manager',
    from_field: 'Sales',
    from_company_type: 'Enterprise',
    to_role: 'Product Manager',
    years_experience: 6,
    months_since_leaving: null,
    dependants: 'Children',
    priority: 'Speed to role',
    availability: ['Weekday evenings (6:00 PM – 8:00 PM)'],
    constraints: [],
    went_back: false,
    years_since_move: null,
    confirmed_at: null,
    preferred_guide_gender: 'No preference',
  };

  const arjun = SEED_GUIDES.find((g) => g.profile.id === 'guide-arjun-k')!;
  const lawGuide = NON_PRODUCT_DEMO_GUIDES.find((g) => g.profile.id === 'guide-advika-n')!;

  const arjunRes = calculateMatchScore(
    varunMove,
    arjun.move_profile,
    'Bengaluru',
    arjun.profile.city
  );
  const lawRes = calculateMatchScore(
    varunMove,
    lawGuide.move_profile,
    'Bengaluru',
    lawGuide.profile.city
  );

  assert.ok(
    arjunRes.score > lawRes.score,
    `Expected Sales->PM guide Arjun (${arjunRes.score}) to outscore Psychology->Law guide (${lawRes.score})`
  );
  console.log('✓ Test 1 passed: Matching score ranks same-move Career Guides higher');

  // 2. Test "At most one New guide" & Demo Profile Hide Switch
  const rankedRealOnly = rankGuides(
    varunMove,
    'Bengaluru',
    [...SEED_GUIDES, ...NON_PRODUCT_DEMO_GUIDES],
    { includeDemoProfiles: false }
  );

  assert.ok(
    rankedRealOnly.matches.length >= 3 && rankedRealOnly.matches.length <= 5,
    `Expected 3 to 5 recommended Career Guides, got ${rankedRealOnly.matches.length}`
  );
  const newGuidesInSet = rankedRealOnly.matches.filter((g) => isNewGuide(g.profile));
  assert.ok(newGuidesInSet.length <= 1, 'Expected at most 1 New Career Guide');
  const hasDemoWhenHidden = rankedRealOnly.matches.some((g) => Boolean(g.profile.is_sample));
  assert.equal(hasDemoWhenHidden, false, 'Admin demo-hide switch must exclude sample profiles');
  console.log('✓ Test 2 passed: Admin switch hides demo profiles and caps New guides at 1');

  // 3. Test Psychology -> Law Career Changer matches 3 Law Career Guides
  const lawMatches = rankGuides(
    DEMO_LAW_CHANGER.move_profile,
    'Bengaluru',
    [...SEED_GUIDES, ...NON_PRODUCT_DEMO_GUIDES],
    { includeDemoProfiles: true }
  );
  const top3Ids = lawMatches.matches.slice(0, 3).map((m) => m.profile.id);
  assert.ok(
    top3Ids.includes('guide-advika-n') &&
      top3Ids.includes('guide-sameer-h') &&
      top3Ids.includes('guide-tara-s'),
    `Expected all 3 Psychology->Law demo guides in top 3, got ${top3Ids.join(', ')}`
  );
  console.log('✓ Test 3 passed: Psychology to law career changer matches all 3 Law Career Guides');

  // 4. Test 4-Week Rollover Cap (1..4)
  const nowMs = new Date('2026-10-26T12:00:00Z').getTime();
  assert.equal(calculateCurrentWeek('2026-10-26T00:00:00Z', nowMs), 1);
  assert.equal(calculateCurrentWeek('2026-10-19T00:00:00Z', nowMs), 2);
  assert.equal(calculateCurrentWeek('2026-09-01T00:00:00Z', nowMs), 4);
  console.log('✓ Test 4 passed: Week rollover increments every 7 days and caps at Week 4');

  // 5. Test Move-Specific Milestones (Marketing -> Investment Banking & Psychology -> Law)
  const ibMilestones = draftPersonalMilestones({
    ...varunMove,
    from_role: 'Brand Marketer',
    from_field: 'Marketing',
    to_role: 'Investment Banking Associate',
  });
  assert.ok(
    ibMilestones.some((m) => m.title.toLowerCase().includes('financial modelling')),
    'Expected Marketing->IB plan to include financial modelling milestone'
  );

  // 6. Test Planned vs Actual Progress Computation
  const progress = computePlanProgress(
    {
      id: 'plan-test',
      switcher_id: 'user-nandini-r',
      guide_id: 'guide-advika-n',
      status: 'finalised',
      milestones: [
        { id: '1', week: 1, title: 'Choose route', completed: true, completed_week: 1 },
        { id: '2', week: 1, title: 'Take mock test', completed: true, completed_week: 1 },
        { id: '3', week: 2, title: 'Speak to 2 lawyers', completed: false },
        { id: '4', week: 3, title: 'Draft SOP', completed: false },
      ],
      baseline: {
        finalised_at: '2025-03-02T10:00:00Z',
        finalised_in_week: 1,
        milestone_target_weeks: [1, 1, 2, 3],
        planned_goals_per_week: { 1: 2, 2: 2, 3: 2, 4: 2 },
      },
      suggested_goals: {},
      updated_at: '2025-03-10T10:00:00Z',
    },
    2
  );
  assert.equal(progress.plannedNow, 3);
  assert.equal(progress.actualNow, 2);
  assert.equal(progress.status, '1 behind');
  console.log('✓ Test 5 & 6 passed: Move-specific milestones and Planned vs Actual calculation verified');
}

runUnitTests();

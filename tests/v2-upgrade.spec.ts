import { test, expect } from '@playwright/test';

test.describe('People Like Me v2 Upgrade', () => {
  test('(a) Email sign-up with a 6-digit OTP code read via local Inbucket / OTP endpoint', async ({
    page,
    request,
  }) => {
    const testEmail = `changer.${Date.now()}@example.com`;

    await page.goto('/signup');
    await expect(page.getByTestId('continue-with-google-btn')).toBeVisible();
    await page.getByTestId('otp-email-input').fill(testEmail);
    await page.getByTestId('send-otp-code-btn').click();

    await expect(page.getByTestId('otp-code-screen')).toBeVisible();

    // Read generated 6-digit OTP from local Inbucket helper endpoint
    const otpRes = await request.get(`/api/auth/inbucket?email=${encodeURIComponent(testEmail)}`);
    expect(otpRes.ok()).toBeTruthy();
    const otpPayload = await otpRes.json();
    expect(otpPayload.code).toMatch(/^\d{6}$/);

    // Fill the 6 single-digit boxes
    const digits = String(otpPayload.code).split('');
    for (let i = 0; i < 6; i++) {
      await page.getByTestId(`otp-digit-${i}`).fill(digits[i]);
    }

    await page.getByTestId('verify-otp-btn').click();
    await expect(page).toHaveURL(/\/onboarding\/objective/);
  });

  test('(b) Skip OTP works when DEMO_SKIP_OTP=true, and skip button is hidden when false', async ({
    page,
  }) => {
    const skipEmail = `demoskip.${Date.now()}@example.com`;

    await page.goto('/signup');
    await page.getByTestId('otp-email-input').fill(skipEmail);
    await page.getByTestId('send-otp-code-btn').click();

    await expect(page.getByTestId('skip-otp-demo-btn')).toBeVisible();
    await page.getByTestId('skip-otp-demo-btn').click();
    await expect(page).toHaveURL(/\/onboarding\/objective/);

    // When DEMO_SKIP_OTP is false, the Skip OTP (demo) button disappears
    await page.addInitScript(() => {
      localStorage.setItem('plm_demo_skip_otp', 'false');
    });
    await page.goto('/signup');
    await page.getByTestId('otp-email-input').fill(`noskip.${Date.now()}@example.com`);
    await page.getByTestId('send-otp-code-btn').click();
    await expect(page.getByTestId('otp-code-screen')).toBeVisible();
    await expect(page.getByTestId('skip-otp-demo-btn')).toHaveCount(0);
  });

  test('(c) Dashboard Home shows strictly 4 blocks with Planned vs Actual matching seeded data', async ({
    page,
  }) => {
    await page.goto('/home');
    await expect(page.getByTestId('layer1-home-dashboard')).toBeVisible();

    // Verify all 4 Layer-1 blocks
    await expect(page.getByTestId('home-block-header')).toContainText('Week 2 of 4');
    await expect(page.getByTestId('home-pace-status-badge')).toContainText('1 behind');
    await expect(page.getByTestId('home-block-chart')).toBeVisible();
    await expect(page.getByTestId('planned-vs-actual-summary')).toContainText(
      'You planned 3 milestones by now and have done 2.'
    );
    await expect(page.getByTestId('home-block-next-call')).toBeVisible();
    await expect(page.getByTestId('home-block-primary-action')).toContainText(
      "Update this week's goals"
    );

    // Two quiet links below
    await expect(page.getByTestId('entry-my-plan')).toBeVisible();
    await expect(page.getByTestId('entry-my-career-guide')).toBeVisible();
  });

  test('(d) Drilling from Home -> Week 2 -> Goal/Milestone detail modal (Layer 1 -> Layer 2 -> Layer 3)', async ({
    page,
  }) => {
    await page.goto('/home');

    // Tap Week 2 node on the Planned vs Actual chart -> opens Layer 2 (/plan?week=2)
    await page.getByTestId('chart-week-node-2').click();
    await expect(page).toHaveURL(/\/plan\?week=2/);
    await expect(page.getByTestId('layer2-weeks-list')).toBeVisible();
    await expect(page.getByTestId('layer2-week-detail-2')).toBeVisible();

    // Tap a goal or milestone in Week 2 -> opens Layer 3 detail modal
    await page.locator('[data-testid^="layer2-goal-item-"], [data-testid^="layer2-milestone-item-"]').first().click();
    await expect(page.getByTestId('layer3-detail-modal')).toBeVisible();
    await expect(page.getByTestId('detail-ask-guide-btn')).toBeVisible();

    await page.getByTestId('detail-ask-guide-btn').click();
    await expect(page.getByTestId('detail-ask-guide-btn')).toContainText('Added to next call agenda');
  });

  test('(e) A Psychology to law career changer sees 3 matching Career Guides with "Why this match"', async ({
    page,
  }) => {
    await page.goto('/home');
    // Enable Demo Mode if not already active and switch to Psychology -> Law demo changer
    const toggleBtn = page.getByTestId('toggle-demo-mode');
    if ((await toggleBtn.innerText()).includes('OFF')) {
      await toggleBtn.click();
    }
    await page.getByTestId('demo-switch-law-move').click();
    await expect(page).toHaveURL(/\/guides/);

    // Verify 3 Psychology -> Law Career Guides with Demo profile badges and Why this match
    await expect(page.getByTestId('guide-card-guide-advika-n')).toBeVisible();
    await expect(page.getByTestId('guide-card-guide-sameer-h')).toBeVisible();
    await expect(page.getByTestId('guide-card-guide-tara-s')).toBeVisible();
    await expect(page.getByTestId('demo-profile-badge-guide-advika-n')).toContainText('Demo profile');

    await page.getByTestId('guide-why-match-btn-guide-advika-n').click();
    await expect(page.getByTestId('why-this-match-sheet')).toBeVisible();
    await expect(page.getByTestId('why-match-guide-section')).toContainText('Law');
  });
});

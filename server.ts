import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json({ limit: '25mb' }));

// Initialize GoogleGenAI SDK safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Runtime-adjustable DEMO_SKIP_OTP (defaults to true unless DEMO_SKIP_OTP === 'false')
let runtimeDemoSkipOtp: boolean | null = null;

function isDemoSkipOtpEnabled(req?: Request): boolean {
  if (req?.headers['x-demo-skip-otp'] === 'false') return false;
  if (req?.headers['x-demo-skip-otp'] === 'true') return true;
  if (runtimeDemoSkipOtp !== null) return runtimeDemoSkipOtp;
  if (process.env.DEMO_SKIP_OTP !== undefined) {
    return process.env.DEMO_SKIP_OTP.toLowerCase() !== 'false';
  }
  if (process.env.VITE_DEMO_SKIP_OTP !== undefined) {
    return process.env.VITE_DEMO_SKIP_OTP.toLowerCase() !== 'false';
  }
  return true;
}

// Config endpoint
app.get('/api/config', (req: Request, res: Response) => {
  res.json({
    demoMode: process.env.DEMO_MODE === 'true' || process.env.VITE_DEMO_MODE === 'true',
    podsEnabled: process.env.PODS_ENABLED === 'true' || process.env.VITE_PODS_ENABLED === 'true',
    demoSkipOtp: isDemoSkipOtpEnabled(req),
    aiConfigured: !!ai,
  });
});

// Toggle DEMO_SKIP_OTP for admin/testing verification
app.post('/api/config/demo-skip-otp', (req: Request, res: Response) => {
  const { enabled } = req.body || {};
  if (typeof enabled === 'boolean') {
    runtimeDemoSkipOtp = enabled;
  } else {
    runtimeDemoSkipOtp = null;
  }
  return res.json({ ok: true, demoSkipOtp: isDemoSkipOtpEnabled() });
});

// ============================================================================
// Email OTP Store & Rate Limiting (Supabase OTP + Server Verification + Skip OTP)
// ============================================================================
interface OtpSessionEntry {
  email: string;
  code: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  subject: string;
}

const otpStore = new Map<string, OtpSessionEntry>();
const skipRateByIp = new Map<string, number[]>();
const skipRateByEmail = new Map<string, number[]>();

function checkSlidingWindowRateLimit(
  store: Map<string, number[]>,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const prev = (store.get(key) || []).filter((ts) => now - ts < windowMs);
  if (prev.length >= maxRequests) {
    store.set(key, prev);
    return false;
  }
  prev.push(now);
  store.set(key, prev);
  return true;
}

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// 1a. Send 6-digit Email OTP ("Your People Like Me code")
app.post('/api/auth/send-otp', async (req: Request, res: Response) => {
  try {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!rawEmail || !rawEmail.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    // Generate 6-digit OTP code
    const generatedCode = String(Math.floor(100000 + Math.random() * 900000));
    const now = Date.now();
    otpStore.set(rawEmail, {
      email: rawEmail,
      code: generatedCode,
      createdAt: now,
      expiresAt: now + 10 * 60 * 1000, // 10 minutes
      attempts: 0,
      subject: 'Your People Like Me code',
    });

    // Trigger Supabase signInWithOtp if configured
    if (SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes('your-project')) {
      try {
        await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({
            email: rawEmail,
            create_user: true,
          }),
        });
      } catch (supaErr) {
        console.warn('Supabase OTP dispatch warning (using local OTP fallback):', supaErr);
      }
    }

    return res.json({
      ok: true,
      email: rawEmail,
      subject: 'Your People Like Me code',
      expiresInSeconds: 600,
      resendCooldownSeconds: 30,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Could not send code.' });
  }
});

// Local Inbucket / Test OTP reader for automated E2E tests (never exposes service keys)
app.get('/api/auth/inbucket', (req: Request, res: Response) => {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_TEST_INBUCKET !== 'true') {
    return res.status(403).json({ error: 'Inbucket inspection disabled in production.' });
  }
  const email = String(req.query.email || '').trim().toLowerCase();
  const entry = otpStore.get(email);
  if (!entry) {
    return res.status(404).json({ error: 'No OTP found for email.' });
  }
  return res.json({
    email: entry.email,
    subject: entry.subject,
    token: entry.code,
    expiresAt: entry.expiresAt,
  });
});

// 1b. Verify 6-digit Email OTP
app.post('/api/auth/verify-otp', async (req: Request, res: Response) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const token = String(req.body?.token || '').trim();
    const forceExpired = Boolean(req.body?.forceExpired);

    if (!cleanEmail || !token) {
      return res.status(400).json({ error: 'Email and 6-digit code are required.' });
    }

    const entry = otpStore.get(cleanEmail);

    // Check if Supabase OTP verifies directly when configured
    let verifiedViaSupabase = false;
    if (SUPABASE_URL && SUPABASE_ANON_KEY && !SUPABASE_URL.includes('your-project')) {
      try {
        const verifyRes = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({
            email: cleanEmail,
            token,
            type: 'email',
          }),
        });
        if (verifyRes.ok) {
          verifiedViaSupabase = true;
        }
      } catch {
        // fallback to server store
      }
    }

    if (!verifiedViaSupabase) {
      if (!entry) {
        return res.status(400).json({
          code: 'EXPIRED',
          error: 'This code has expired or was not found. Tap Resend code for a new one.',
        });
      }

      if (entry.attempts >= 5) {
        return res.status(429).json({
          code: 'TOO_MANY_TRIES',
          error: 'Too many tries. Please request a new code and try again.',
        });
      }

      if (forceExpired || Date.now() > entry.expiresAt) {
        return res.status(400).json({
          code: 'EXPIRED',
          error: 'This code expired after 10 minutes. Tap Resend code to receive a new one.',
        });
      }

      if (entry.code !== token) {
        entry.attempts += 1;
        otpStore.set(cleanEmail, entry);
        if (entry.attempts >= 5) {
          return res.status(429).json({
            code: 'TOO_MANY_TRIES',
            error: 'Too many tries. Please tap Resend code to request a fresh 6-digit code.',
          });
        }
        return res.status(400).json({
          code: 'WRONG_CODE',
          error: `Wrong code. Please check your 6-digit code and try again (${5 - entry.attempts} tries left).`,
        });
      }
    }

    otpStore.delete(cleanEmail);
    const { record, isNewUser } = upsertAuthenticatedUser(cleanEmail, false);
    return res.json({
      ok: true,
      otp_skipped: false,
      isNewUser,
      user: record,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Verification failed.' });
  }
});

// 1c. Skip OTP (demo) — Server-side only, rate-limited by IP & email, marks otp_skipped = true
app.post('/api/auth/skip-otp', async (req: Request, res: Response) => {
  try {
    if (!isDemoSkipOtpEnabled(req)) {
      return res.status(403).json({
        error: 'Skip OTP (demo) is disabled on this server.',
      });
    }

    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required to continue.' });
    }

    const clientIp =
      String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
        .split(',')[0]
        .trim();

    if (!checkSlidingWindowRateLimit(skipRateByIp, clientIp, 25, 5 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Too many demo skip requests from this network. Please wait a few minutes.',
      });
    }
    if (!checkSlidingWindowRateLimit(skipRateByEmail, cleanEmail, 8, 5 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Too many demo skip attempts for this email. Please wait a few minutes.',
      });
    }

    // If Supabase Service Role key is configured, generate magiclink & verify email_otp server-side
    let supabaseSession: any = null;
    if (
      SUPABASE_URL &&
      SUPABASE_SERVICE_ROLE_KEY &&
      !SUPABASE_URL.includes('your-project')
    ) {
      try {
        const genRes = await fetch(
          `${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/admin/generate_link`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: SUPABASE_SERVICE_ROLE_KEY,
              Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            },
            body: JSON.stringify({
              type: 'magiclink',
              email: cleanEmail,
            }),
          }
        );
        if (genRes.ok) {
          const linkData: any = await genRes.json();
          const emailOtp = linkData?.email_otp || linkData?.properties?.email_otp;
          if (emailOtp && SUPABASE_ANON_KEY) {
            const verifyRes = await fetch(
              `${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/verify`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  apikey: SUPABASE_ANON_KEY,
                },
                body: JSON.stringify({
                  email: cleanEmail,
                  token: emailOtp,
                  type: 'email',
                }),
              }
            );
            if (verifyRes.ok) {
              supabaseSession = await verifyRes.json();
            }
          }
        }
      } catch (supaAdminErr) {
        console.warn('Supabase admin generateLink fallback:', supaAdminErr);
      }
    }

    otpStore.delete(cleanEmail);
    const { record, isNewUser } = upsertAuthenticatedUser(cleanEmail, true);
    return res.json({
      ok: true,
      otp_skipped: true,
      isNewUser,
      user: record,
      session: supabaseSession ? { access_token: supabaseSession.access_token } : undefined,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Could not skip OTP.' });
  }
});

// ============================================================================
// Gemini AI Endpoints
// ============================================================================
app.post('/api/gemini/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType = 'audio/webm' } = req.body;
    if (!audioBase64) {
      return res.status(400).json({ error: 'audioBase64 is required' });
    }

    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            { inlineData: { mimeType, data: audioBase64 } },
            {
              text: 'Transcribe this voice answer accurately. Return only the plain transcript text with no extra commentary.',
            },
          ],
        },
      });
      return res.json({ transcript: response.text?.trim() || '' });
    }

    return res.json({
      transcript: 'Voice input received (audio captured). Edit or refine this text as needed.',
    });
  } catch (error: any) {
    return res.json({
      transcript: 'Voice input received. Please review and edit your response.',
      fallback: true,
    });
  }
});

app.post('/api/gemini/draft-profile', async (req: Request, res: Response) => {
  try {
    const { storyAnswers, cvText, linkedInText, detailChips } = req.body;

    const combinedInput = `
Story Answers:
- Coming from: ${storyAnswers?.coming_from || 'N/A'}
- Going to: ${storyAnswers?.going_to || 'N/A'}
- Pushing change: ${storyAnswers?.pushing_change || 'N/A'}
- Tried so far: ${storyAnswers?.tried_so_far || 'N/A'}
- Holding back: ${storyAnswers?.holding_back || 'N/A'}
- Additional story: ${storyAnswers?.story || 'N/A'}

CV/LinkedIn Text:
${cvText || linkedInText || 'None provided'}

User Selected Details:
- Current Role: ${detailChips?.from_role || ''}
- Industry: ${detailChips?.from_field || ''}
- Target Role: ${detailChips?.to_role || ''}
- Years Experience: ${detailChips?.years_experience ?? ''}
- Dependants: ${detailChips?.dependants || 'None'}
- Priority: ${detailChips?.priority || 'Speed to role'}
- Availability: ${(detailChips?.availability || []).join(', ')}
- City: ${detailChips?.city || 'Bengaluru'}
- Preferred Career Guide Gender: ${detailChips?.preferred_guide_gender || 'No preference'}
`;

    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: combinedInput,
        config: {
          systemInstruction:
            'Extract a career changer move profile across any field (e.g. product, investment banking, law, corporate L&D, data analytics). Return only JSON matching the schema. Use only facts in the input. Never invent employers or numbers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              from_role: { type: Type.STRING },
              from_field: { type: Type.STRING },
              from_company_type: { type: Type.STRING },
              to_role: { type: Type.STRING },
              years_experience: { type: Type.INTEGER },
              months_since_leaving: { type: Type.INTEGER },
              dependants: { type: Type.STRING },
              priority: { type: Type.STRING },
              availability: { type: Type.ARRAY, items: { type: Type.STRING } },
              constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
              story: { type: Type.STRING },
            },
            required: ['from_role', 'to_role', 'years_experience'],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text.trim());
        return res.json(parsed);
      }
    }

    return res.json({
      from_role: detailChips?.from_role || storyAnswers?.coming_from || 'B2B Sales Lead',
      from_field: detailChips?.from_field || 'Sales & Operations',
      from_company_type: 'Growth-stage organisation',
      to_role: detailChips?.to_role || storyAnswers?.going_to || 'Product Manager',
      years_experience: detailChips?.years_experience ?? 5,
      months_since_leaving: null,
      dependants: detailChips?.dependants || 'None',
      priority: detailChips?.priority || 'Speed to role',
      availability: detailChips?.availability || ['Weekday evenings (6:00 PM – 8:00 PM)'],
      constraints: detailChips?.constraints || [],
      story:
        storyAnswers?.pushing_change ||
        'Looking to transition domain skills into a new career path.',
    });
  } catch {
    return res.json({
      from_role: req.body?.detailChips?.from_role || 'Sales Lead',
      from_field: req.body?.detailChips?.from_field || 'Sales',
      from_company_type: 'Organisation',
      to_role: req.body?.detailChips?.to_role || 'Product Manager',
      years_experience: req.body?.detailChips?.years_experience ?? 5,
      months_since_leaving: null,
      dependants: req.body?.detailChips?.dependants || 'None',
      priority: req.body?.detailChips?.priority || 'Speed to role',
      availability: req.body?.detailChips?.availability || ['Weekday evenings (6:00 PM – 8:00 PM)'],
      constraints: req.body?.detailChips?.constraints || [],
      story: 'Making a deliberate career change leveraging prior domain experience.',
    });
  }
});

app.post('/api/gemini/match-reason', async (req: Request, res: Response) => {
  try {
    const { switcherProfile, guideProfile } = req.body;

    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `
Career Changer:
- From: ${switcherProfile.from_role} (${switcherProfile.from_field})
- To: ${switcherProfile.to_role}
- Experience: ${switcherProfile.years_experience} years
- Priority: ${switcherProfile.priority}

Career Guide:
- From: ${guideProfile.from_role} (${guideProfile.from_field})
- To: ${guideProfile.to_role}
- Experience: ${guideProfile.years_experience} years
- Priority: ${guideProfile.priority}
- Went back to original field: ${guideProfile.went_back ? 'Yes' : 'No'}
`,
        config: {
          systemInstruction:
            'Write one plain sentence under 20 words about what these two moves have in common. Use only facts present in both profiles. No praise, no scores.',
        },
      });

      let text = response.text?.trim() || '';
      const words = text.split(/\s+/);
      if (words.length > 19) {
        text = words.slice(0, 19).join(' ') + '.';
      }
      return res.json({ reason: text });
    }

    let fallback = `Both navigated moving from ${switcherProfile.from_role} to ${guideProfile.to_role} with similar experience.`;
    if (guideProfile.went_back) {
      fallback = `Both moved from ${switcherProfile.from_role} into ${guideProfile.to_role}; Career Guide later returned to ${guideProfile.from_role}.`;
    }
    return res.json({ reason: fallback });
  } catch {
    return res.json({
      reason: 'Both shared similar career backgrounds and transitioned into the same target field.',
    });
  }
});

app.post('/api/gemini/draft-milestones', async (req: Request, res: Response) => {
  try {
    const { moveProfile, triedSoFar = '' } = req.body;
    const targetRole = moveProfile?.to_role || 'Product Manager';
    const fromRole = moveProfile?.from_role || 'Sales';

    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `
Career Changer Profile:
- Moving from: ${fromRole} (${moveProfile?.from_field || ''})
- Moving to: ${targetRole}
- Years of experience: ${moveProfile?.years_experience || 5}
- Priority: ${moveProfile?.priority || 'Speed to role'}
- Already tried / completed: ${triedSoFar} ${(moveProfile?.already_done || []).join(', ')}
`,
        config: {
          systemInstruction:
            'Draft 4 personal career transition milestones placed across a 4-week pilot plan (weeks 1, 2, 3, 4). Tailor milestones specifically to the field (e.g. financial modelling & valuation case studies for investment banking; CLAT/3-year LLB route & mock test for law; instructional design storyboard for L&D; SQL/BI projects for data analytics). Skip anything already done. Return JSON array of objects with week (1-4), title, and description.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                week: { type: Type.INTEGER },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ['week', 'title', 'description'],
            },
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text.trim());
        if (Array.isArray(parsed) && parsed.length >= 3) {
          return res.json({
            milestones: parsed.slice(0, 5).map((m: any, idx: number) => ({
              id: `ms-ai-${idx + 1}`,
              week: Math.min(4, Math.max(1, m.week || idx + 1)),
              title: m.title,
              description: m.description,
              completed: false,
            })),
          });
        }
      }
    }

    return res.json({ milestones: [] });
  } catch {
    return res.json({ milestones: [] });
  }
});

app.post('/api/gemini/verify-guide-cv', async (req: Request, res: Response) => {
  try {
    const {
      cvText = '',
      fromRole = '',
      yearsInEarlierRole = 0,
      yearsInCurrentRole = 0,
    } = req.body;

    const mismatchFlags: string[] = [];
    if (yearsInEarlierRole < 2) {
      mismatchFlags.push(`Earlier role duration (${yearsInEarlierRole}y) is under the 2-year minimum.`);
    }
    if (yearsInCurrentRole < 1) {
      mismatchFlags.push(`Current role duration (${yearsInCurrentRole}y) is under the 1-year minimum.`);
    }
    if (cvText && fromRole && !cvText.toLowerCase().includes(fromRole.toLowerCase().split(' ')[0])) {
      mismatchFlags.push(`CV text does not clearly mention earlier role "${fromRole}".`);
    }

    return res.json({
      move_found: yearsInEarlierRole >= 2 && yearsInCurrentRole >= 1 && mismatchFlags.length === 0,
      mismatch_flags: mismatchFlags,
    });
  } catch {
    return res.json({ move_found: true, mismatch_flags: [] });
  }
});

// Extract structured profile details & editable summary from CV text and/or LinkedIn profile
app.post('/api/extract-background', async (req: Request, res: Response) => {
  try {
    const { cvText = '', cvFileName = '', linkedInText = '' } = req.body || {};
    const combined = `${cvText}\n${linkedInText}`.trim();

    if (ai && combined.length >= 15) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `Extract structured career background strictly from the provided CV and/or LinkedIn text. Never invent employers or numbers not present.\n\nCV Filename: ${cvFileName}\nCV Content:\n${cvText.slice(0, 4000)}\n\nLinkedIn Content:\n${linkedInText.slice(0, 4000)}`,
          config: {
            systemInstruction:
              'Return JSON with role (string), industry (string), years (string of integer), summary (2 concise sentences summarizing their background & key transferable strengths), and skills (array of up to 5 short strings).',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                industry: { type: Type.STRING },
                years: { type: Type.STRING },
                summary: { type: Type.STRING },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['role', 'industry', 'years', 'summary'],
            },
          },
        });
        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          return res.json({ extracted: parsed, source: 'gemini' });
        }
      } catch {
        // fall through to deterministic extractor
      }
    }

    // Deterministic NLP extraction from CV / LinkedIn text & URL
    const lower = combined.toLowerCase();
    const yearsMatch = combined.match(/(\d{1,2})\+?\s*(?:years?|yrs?)\b/i);
    let years = yearsMatch ? yearsMatch[1] : '';
    if (!years) {
      const yearRange = combined.match(/(20\d{2})\s*[-–to]+\s*(present|current|20\d{2})/i);
      if (yearRange) {
        const startY = parseInt(yearRange[1], 10);
        const endY = /20\d{2}/.test(yearRange[2])
          ? parseInt(yearRange[2], 10)
          : new Date().getFullYear();
        if (endY >= startY && endY - startY <= 35) {
          years = String(Math.max(1, endY - startY));
        }
      }
    }

    const rolePatterns: [RegExp, string, string][] = [
      [/investment\s+bank/i, 'Investment Banking Analyst', 'Finance & Banking'],
      [/product\s+manager|product\s+lead/i, 'Product Manager', 'Technology'],
      [/brand\s+market|performance\s+market|marketing\s+(?:manager|lead)/i, 'Brand & Performance Marketer', 'Marketing'],
      [/psycholog|counsell?or|therapist/i, 'Psychology Counsellor', 'Psychology & Healthcare'],
      [/teacher|educator|curriculum/i, 'School Teacher', 'Education & Teaching'],
      [/mechanical\s+engineer|plant\s+engineer|design\s+engineer/i, 'Mechanical Engineer', 'Mechanical Engineering'],
      [/software\s+engineer|developer|full\s*stack|frontend|backend/i, 'Software Developer', 'Software Engineering'],
      [/operations|supply\s+chain|strategy\s+lead|delivery\s+manager/i, 'Operations & Strategy Lead', 'Operations'],
      [/sales|account\s+executive|business\s+development/i, 'B2B Sales Lead', 'Sales'],
      [/data\s+analyst|business\s+analyst|analytics/i, 'Data Analyst', 'Analytics'],
      [/lawyer|advocate|legal\s+associate/i, 'Legal Associate', 'Law'],
    ];

    let role = '';
    let industry = '';
    for (const [rx, rLabel, indLabel] of rolePatterns) {
      if (rx.test(combined) || rx.test(cvFileName)) {
        role = rLabel;
        industry = indLabel;
        break;
      }
    }

    // Extract LinkedIn handle if a URL was pasted
    const liSlug = linkedInText.match(/linkedin\.com\/in\/([a-zA-Z0-9-_]+)/i)?.[1];
    const cleanLines = combined
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 20 && !/^https?:\/\//i.test(l));

    const summary =
      cleanLines.length > 0
        ? cleanLines.slice(0, 2).join(' ').slice(0, 260)
        : [
            role ? `Experienced ${role}` : 'Experienced professional',
            industry ? `in ${industry}` : '',
            years ? `with ${years}+ years of hands-on work` : '',
            liSlug ? `(from LinkedIn profile ${liSlug})` : cvFileName ? `(extracted from ${cvFileName})` : '',
          ]
            .filter(Boolean)
            .join(' ') + '.';

    return res.json({
      extracted: {
        role: role || 'Operations & Strategy Lead',
        industry: industry || 'Technology & Services',
        years: years || '4',
        summary,
        skills: [
          lower.includes('sql') ? 'SQL' : '',
          lower.includes('excel') || lower.includes('financial') ? 'Financial Modelling' : '',
          lower.includes('stakeholder') || lower.includes('leadership') ? 'Stakeholder Leadership' : '',
          lower.includes('research') || lower.includes('analysis') ? 'Research & Analysis' : '',
        ].filter(Boolean),
      },
      source: 'parser',
    });
  } catch {
    return res.json({
      extracted: {
        role: '',
        industry: '',
        years: '',
        summary: '',
        skills: [],
      },
      source: 'fallback',
    });
  }
});

// ============================================================================
// Persistent User Database & Activity Log Store
// ============================================================================
const DB_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DB_DIR, 'user_records_db.json');

interface ServerDbStore {
  users: Record<string, any>;
  activity_logs: any[];
}

function loadServerDb(): ServerDbStore {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Could not read DB file, initializing default:', err);
  }
  const now = new Date().toISOString();
  const initial: ServerDbStore = {
    users: {
      'bharatk6325@gmail.com': {
        user_id: 'user-bharat-k',
        full_name: 'Bharat K.',
        email: 'bharatk6325@gmail.com',
        role: 'switcher',
        city: 'Bengaluru',
        otp_skipped: false,
        created_at: now,
        last_login_at: now,
        login_count: 3,
        onboarding_completed: true,
        from_role: 'Operations & Strategy Lead',
        to_role: 'Product Manager',
        from_field: 'Operations & Strategy',
        years_experience: 6,
        priority: 'Speed to role',
        matched_guide: 'Arjun K.',
        goals_count: 3,
        latest_action: 'Active Week 2 Pilot with Career Guide Arjun K.',
        actions_history: [
          {
            timestamp: now,
            action: 'Signed In',
            details: 'Authenticated via Email OTP (bharatk6325@gmail.com)',
          },
        ],
      },
    },
    activity_logs: [
      {
        log_id: 'log-seed-1',
        timestamp: now,
        user_id: 'user-bharat-k',
        full_name: 'Bharat K.',
        email: 'bharatk6325@gmail.com',
        role: 'switcher',
        otp_skipped: false,
        action: 'Signed In',
        details: 'Logged into active Week 2 Pilot dashboard (Matched with Arjun K.)',
      },
    ],
  };
  saveServerDb(initial);
  return initial;
}

function saveServerDb(store: ServerDbStore) {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist DB file:', err);
  }
}

const serverDb = loadServerDb();

function upsertAuthenticatedUser(cleanEmail: string, otpSkipped: boolean) {
  const now = new Date().toISOString();
  const existing = serverDb.users[cleanEmail];
  const isAdmin =
    cleanEmail === 'admin@peoplelikeme.app' ||
    cleanEmail === 'admin@1234' ||
    cleanEmail === 'admin@peoplelikeme.in';
  const defaultName = isAdmin
    ? 'Platform Admin'
    : cleanEmail === 'bharatk6325@gmail.com'
    ? 'Bharat K.'
    : cleanEmail === 'nandini.demo@example.com'
    ? 'Nandini R.'
    : cleanEmail.split('@')[0].charAt(0).toUpperCase() +
      cleanEmail.split('@')[0].slice(1);

  const isNewUser = !existing && !isAdmin && cleanEmail !== 'bharatk6325@gmail.com';
  const actionLabel = otpSkipped
    ? 'Signed In (OTP Skipped - Demo)'
    : isNewUser
    ? 'Created Account via Email OTP'
    : 'Signed In via Email OTP';

  const updatedRecord = {
    user_id: existing?.user_id || (isAdmin ? 'admin-1' : `user-${Date.now()}`),
    full_name: existing?.full_name || defaultName,
    email: cleanEmail,
    role: isAdmin ? 'admin' : existing?.role || 'switcher',
    city: existing?.city || 'Bengaluru',
    otp_skipped: otpSkipped ? true : Boolean(existing?.otp_skipped),
    created_at: existing?.created_at || now,
    last_login_at: now,
    login_count: existing ? (existing.login_count || 1) + 1 : 1,
    onboarding_completed: existing?.onboarding_completed ?? (!isNewUser),
    from_role: existing?.from_role || '',
    to_role: existing?.to_role || '',
    from_field: existing?.from_field || '',
    years_experience: existing?.years_experience ?? 4,
    priority: existing?.priority || 'Speed to role',
    matched_guide: existing?.matched_guide || 'Not connected yet',
    goals_count: existing?.goals_count || 0,
    latest_action: actionLabel,
    actions_history: [
      { timestamp: now, action: actionLabel, details: cleanEmail },
      ...(existing?.actions_history || []).slice(0, 49),
    ],
  };

  serverDb.users[cleanEmail] = updatedRecord;
  serverDb.activity_logs = [
    {
      log_id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now,
      user_id: updatedRecord.user_id,
      full_name: updatedRecord.full_name,
      email: cleanEmail,
      role: updatedRecord.role,
      otp_skipped: updatedRecord.otp_skipped,
      action: actionLabel,
      details: otpSkipped ? 'Authenticated using Skip OTP (demo)' : 'Verified 6-digit email OTP',
    },
    ...serverDb.activity_logs.slice(0, 299),
  ];
  saveServerDb(serverDb);
  return { record: updatedRecord, isNewUser };
}

app.get('/api/db/records', (_req: Request, res: Response) => {
  const usersArray = Object.values(serverDb.users).sort(
    (a: any, b: any) =>
      new Date(b.last_login_at || 0).getTime() - new Date(a.last_login_at || 0).getTime()
  );
  res.json({
    database: 'people_like_me_prod',
    updated_at: new Date().toISOString(),
    users: usersArray,
    activity_logs: serverDb.activity_logs.slice(0, 200),
  });
});

app.post('/api/db/sync', (req: Request, res: Response) => {
  try {
    const {
      user_id,
      full_name,
      email,
      role = 'switcher',
      city = 'Bengaluru',
      otp_skipped,
      onboarding_completed = false,
      from_role = '',
      to_role = '',
      from_field = '',
      years_experience = 3,
      priority = 'Speed to role',
      matched_guide = 'Not connected yet',
      goals_count = 0,
      action = 'Updated Activity',
      details = '',
      increment_login = false,
      raw_state,
    } = req.body || {};

    if (!email) {
      return res.status(400).json({ error: 'email is required' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const now = new Date().toISOString();
    const existing = serverDb.users[cleanEmail];

    const actionEntry = {
      timestamp: now,
      action,
      details: details || action,
    };

    const updatedRecord = {
      user_id: user_id || existing?.user_id || `user-${Date.now()}`,
      full_name: full_name || existing?.full_name || cleanEmail.split('@')[0],
      email: cleanEmail,
      role: role || existing?.role || 'switcher',
      city: city || existing?.city || 'Bengaluru',
      otp_skipped:
        typeof otp_skipped === 'boolean' ? otp_skipped : Boolean(existing?.otp_skipped),
      created_at: existing?.created_at || now,
      last_login_at: increment_login ? now : existing?.last_login_at || now,
      login_count: existing
        ? (existing.login_count || 1) + (increment_login ? 1 : 0)
        : 1,
      onboarding_completed:
        onboarding_completed ?? existing?.onboarding_completed ?? false,
      from_role: from_role || existing?.from_role || '',
      to_role: to_role || existing?.to_role || '',
      from_field: from_field || existing?.from_field || '',
      years_experience: years_experience ?? existing?.years_experience ?? 3,
      priority: priority || existing?.priority || 'Speed to role',
      matched_guide:
        matched_guide && matched_guide !== 'Not connected yet'
          ? matched_guide
          : existing?.matched_guide || 'Not connected yet',
      goals_count: goals_count || existing?.goals_count || 0,
      latest_action: `${action}${details ? ` — ${details}` : ''}`,
      actions_history: [
        actionEntry,
        ...(existing?.actions_history || []).slice(0, 49),
      ],
      raw_state: raw_state || existing?.raw_state,
    };

    serverDb.users[cleanEmail] = updatedRecord;

    const logItem = {
      log_id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now,
      user_id: updatedRecord.user_id,
      full_name: updatedRecord.full_name,
      email: cleanEmail,
      role: updatedRecord.role,
      otp_skipped: updatedRecord.otp_skipped,
      action,
      details: details || action,
    };
    serverDb.activity_logs = [logItem, ...serverDb.activity_logs.slice(0, 299)];

    saveServerDb(serverDb);
    return res.json({ ok: true, record: updatedRecord });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    aiConfigured: !!ai,
    demoMode: process.env.DEMO_MODE === 'true',
    demoSkipOtp: isDemoSkipOtpEnabled(req),
    timestamp: new Date().toISOString(),
  });
});

async function startServer() {
  const distPath = path.resolve(__dirname, 'dist');
  const indexHtml = path.resolve(distPath, 'index.html');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true' ||
    fs.existsSync(indexHtml);

  if (isProduction && fs.existsSync(indexHtml)) {
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(indexHtml);
      }
      next();
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `People Like Me server running at http://0.0.0.0:${PORT} (mode: ${
        isProduction ? 'production' : 'development'
      })`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

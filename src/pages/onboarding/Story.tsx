import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OnboardingProgressBar } from '../../components/OnboardingProgressBar';
import { transcribeVoiceAudio } from '../../lib/gemini';
import {
  Mic,
  MicOff,
  ArrowLeft,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Clock,
  Check,
  Trash2,
  Send,
} from 'lucide-react';

interface MergedPromptConfig {
  key: 'where_from_to' | 'pushing_and_holding' | 'tried_so_far';
  title: string;
  helper: string;
  groups: {
    groupKey: string;
    label: string;
    options: string[];
  }[];
  placeholder: string;
}

const MERGED_PROMPTS: MergedPromptConfig[] = [
  {
    key: 'where_from_to',
    title: '1. Where are you coming from, and where do you want to go?',
    helper: 'Tap what fits best first, then add any extra detail below if you like.',
    groups: [
      {
        groupKey: 'coming_from_chips',
        label: 'Coming from',
        options: [
          'B2B Sales Lead',
          'Operations & Delivery',
          'Software Developer',
          'Brand / Performance Marketing',
          'Psychology / Counselling',
          'School Teacher',
          'Mechanical Engineering',
        ],
      },
      {
        groupKey: 'going_to_chips',
        label: 'Moving into',
        options: [
          'Product Manager',
          'Investment Banking',
          'Law (CLAT or LLB)',
          'Learning and Development',
          'Data Analytics',
          'Product Designer',
          'Business Consulting',
        ],
      },
    ],
    placeholder:
      'Example: Psychology graduate and school counsellor moving into a 3-year LLB and legal practice.',
  },
  {
    key: 'pushing_and_holding',
    title: "2. What's pushing you to change, and what's holding you back?",
    helper: 'Select one or more reasons pushing your move and any hurdles you face.',
    groups: [
      {
        groupKey: 'pushing_chips',
        label: 'Pushing me to change',
        options: [
          'Want more growth',
          'Want better pay',
          'Want more meaning',
          "Environment didn't suit me",
        ],
      },
      {
        groupKey: 'holding_chips',
        label: 'Holding me back',
        options: [
          "Don't know where to start",
          'Worried about a pay cut',
          'No time alongside my job',
          'Lack of confidence',
        ],
      },
    ],
    placeholder:
      'Example: Unsure whether to pick CLAT PG or a 3-year LLB and how to position my counselling background.',
  },
  {
    key: 'tried_so_far',
    title: '3. What have you tried so far?',
    helper: "We'll skip anything you've already completed when drafting your 4-week plan.",
    groups: [
      {
        groupKey: 'tried_chips',
        label: 'Steps already taken',
        options: [
          'Rewrote my CV',
          'Updated LinkedIn',
          'Spoke to people in the role',
          'Completed a course or mock test',
          'Applied to roles already',
          'Just getting started',
        ],
      },
    ],
    placeholder:
      'Example: Updated my CV, researched law entrance exams, and spoke with one alumnus.',
  },
];

const CHIP_TO_FIELD: Record<string, string> = {
  'B2B Sales Lead': 'Sales',
  'Operations & Delivery': 'Operations',
  'Software Developer': 'Software Engineering',
  'Brand / Performance Marketing': 'Marketing',
  'Psychology / Counselling': 'Psychology',
  'School Teacher': 'Education & Teaching',
  'Mechanical Engineering': 'Mechanical Engineering',
};

interface VoicePreviewDraft {
  transcript: string;
  audioUrl?: string;
}

export const Story: React.FC = () => {
  const { storyAnswers, saveStoryAnswer, setDetailChips } = useApp();
  const navigate = useNavigate();

  const [selectedChips, setSelectedChips] = useState<Record<string, string[]>>({
    coming_from_chips: [],
    going_to_chips: [],
    pushing_chips: [],
    holding_chips: [],
    tried_chips: [],
  });

  const [localNotes, setLocalNotes] = useState<Record<string, string>>({
    where_from_to: storyAnswers.coming_from?.answer || '',
    pushing_and_holding: storyAnswers.pushing_change?.answer || '',
    tried_so_far: storyAnswers.tried_so_far?.answer || '',
  });

  // Voice preview state per prompt (shows recorded transcript + audio playback before publishing)
  const [voiceDrafts, setVoiceDrafts] = useState<Record<string, VoicePreviewDraft | null>>({});
  const [activeVoicePrompt, setActiveVoicePrompt] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcribingKey, setTranscribingKey] = useState<string | null>(null);
  const [publishedSuccessKey, setPublishedSuccessKey] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const liveTranscriptRef = useRef<string>('');
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const toggleChip = (groupKey: string, option: string) => {
    setSelectedChips((prev) => {
      const current = prev[groupKey] || [];
      const updated = current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option];
      return { ...prev, [groupKey]: updated };
    });
  };

  const syncMergedAnswersToContext = () => {
    const fromRoleChip = selectedChips.coming_from_chips[0] || '';
    const toRoleChip = selectedChips.going_to_chips[0] || '';
    const fromToText = [
      selectedChips.coming_from_chips.length
        ? `Coming from: ${selectedChips.coming_from_chips.join(', ')}`
        : '',
      selectedChips.going_to_chips.length
        ? `Moving to: ${selectedChips.going_to_chips.join(', ')}`
        : '',
      localNotes.where_from_to.trim(),
    ]
      .filter(Boolean)
      .join('. ');

    const pushingText = [
      selectedChips.pushing_chips.length
        ? `Pushing change: ${selectedChips.pushing_chips.join(', ')}`
        : '',
      localNotes.pushing_and_holding.trim(),
    ]
      .filter(Boolean)
      .join('. ');

    const holdingText = selectedChips.holding_chips.length
      ? `Holding back: ${selectedChips.holding_chips.join(', ')}`
      : localNotes.pushing_and_holding.trim();

    const triedText = [
      selectedChips.tried_chips.join(', '),
      localNotes.tried_so_far.trim(),
    ]
      .filter(Boolean)
      .join('. ');

    if (fromRoleChip || localNotes.where_from_to.trim()) {
      saveStoryAnswer('coming_from', fromRoleChip || localNotes.where_from_to.trim(), 'text');
    }
    if (toRoleChip) {
      saveStoryAnswer('going_to', toRoleChip, 'text');
    }
    if (fromToText) {
      saveStoryAnswer('story', fromToText, 'text');
    }
    if (pushingText) {
      saveStoryAnswer('pushing_change', pushingText, 'text');
    }
    if (holdingText) {
      saveStoryAnswer('holding_back', holdingText, 'text');
    }
    if (triedText) {
      saveStoryAnswer('tried_so_far', triedText, 'text');
    }

    if (fromRoleChip || toRoleChip) {
      setDetailChips((prev) => ({
        ...prev,
        from_role: fromRoleChip || prev.from_role,
        from_field: fromRoleChip ? CHIP_TO_FIELD[fromRoleChip] || fromRoleChip : prev.from_field,
        to_role: toRoleChip || prev.to_role,
      }));
    }
  };

  const startRecording = async (promptKey: string) => {
    try {
      setVoiceError(null);
      setActiveVoicePrompt(promptKey);
      setIsRecording(true);
      setPublishedSuccessKey(null);
      liveTranscriptRef.current = '';
      setVoiceDrafts((prev) => ({ ...prev, [promptKey]: { transcript: '' } }));

      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognitionRef.current = recognition;
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';

          recognition.onresult = (event: any) => {
            let sessionTranscript = '';
            for (let i = 0; i < event.results.length; i++) {
              sessionTranscript += event.results[i][0].transcript + ' ';
            }
            const clean = sessionTranscript.trim();
            liveTranscriptRef.current = clean;
            setVoiceDrafts((prev) => ({
              ...prev,
              [promptKey]: { ...(prev[promptKey] || {}), transcript: clean },
            }));
          };
          recognition.start();
        } catch {
          // fallback to MediaRecorder
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);

        if (!liveTranscriptRef.current) {
          setTranscribingKey(promptKey);
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Data = (reader.result as string)?.split(',')[1];
            let transcript = '';
            if (base64Data) {
              transcript = (await transcribeVoiceAudio(base64Data)) || '';
            }
            setVoiceDrafts((prev) => ({
              ...prev,
              [promptKey]: {
                transcript:
                  transcript ||
                  'Voice recording captured — review or type a quick note here, then click Publish.',
                audioUrl,
              },
            }));
            setTranscribingKey(null);
          };
        } else {
          setVoiceDrafts((prev) => ({
            ...prev,
            [promptKey]: {
              transcript: liveTranscriptRef.current,
              audioUrl,
            },
          }));
        }
        setActiveVoicePrompt(null);
      };

      mediaRecorder.start();
    } catch {
      setIsRecording(false);
      setActiveVoicePrompt(null);
      setVoiceError(
        'Microphone access was unavailable. You can tap options above or type directly in the text box.'
      );
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const publishVoiceDraft = (promptKey: string) => {
    const draft = voiceDrafts[promptKey];
    if (!draft?.transcript?.trim()) return;
    setLocalNotes((prev) => {
      const existing = (prev[promptKey] || '').trim();
      const combined = existing
        ? `${existing} ${draft.transcript.trim()}`
        : draft.transcript.trim();
      return { ...prev, [promptKey]: combined };
    });
    setVoiceDrafts((prev) => ({ ...prev, [promptKey]: null }));
    setPublishedSuccessKey(promptKey);
  };

  const discardVoiceDraft = (promptKey: string) => {
    setVoiceDrafts((prev) => ({ ...prev, [promptKey]: null }));
  };

  const handleContinue = () => {
    syncMergedAnswersToContext();
    navigate('/onboarding/background');
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <OnboardingProgressBar step={1} label="Your story" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft text-accent text-sm font-medium">
              <Clock className="w-4 h-4" />
              <span>About 3 minutes · Tap options, type, or record a voice note</span>
            </div>
            <h1 className="text-[28px] leading-tight font-semibold text-ink">
              Your story in 3 quick steps
            </h1>
            <p className="text-base text-muted">
              Tap the options that fit you best across any field. Add optional details or voice notes right beside each text box.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/onboarding/background')}
            className="self-start sm:self-auto px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-muted hover:text-ink cursor-pointer"
          >
            Skip for now
          </button>
        </div>

        {voiceError && (
          <div className="p-3.5 rounded-xl bg-surface border border-danger/40 text-sm text-danger">
            {voiceError}
          </div>
        )}

        <div className="space-y-4">
          {MERGED_PROMPTS.map((prompt) => {
            const isThisPromptRecording = activeVoicePrompt === prompt.key && isRecording;
            const isThisPromptTranscribing = transcribingKey === prompt.key;
            const draft = voiceDrafts[prompt.key];
            const hasPublishedFeedback = publishedSuccessKey === prompt.key;

            return (
              <div
                key={prompt.key}
                data-testid={`story-prompt-${prompt.key}`}
                className="bg-surface border border-border rounded-xl p-6 space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-ink">{prompt.title}</h2>
                  <p className="text-sm text-muted">{prompt.helper}</p>
                </div>

                {/* Tap-to-select chips */}
                <div className="space-y-3">
                  {prompt.groups.map((grp) => (
                    <div key={grp.groupKey} className="space-y-2">
                      <span className="text-sm font-medium text-muted block">{grp.label}</span>
                      <div className="flex flex-wrap gap-2">
                        {grp.options.map((opt) => {
                          const isSelected = (selectedChips[grp.groupKey] || []).includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleChip(grp.groupKey, opt)}
                              className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer border ${
                                isSelected
                                  ? 'bg-primary-soft border-primary text-primary'
                                  : 'bg-bg border-border text-ink hover:border-primary/50'
                              }`}
                            >
                              {isSelected && <Check className="w-4 h-4 shrink-0" />}
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Text Box WITH Voice Button anchored right next to it */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label
                      htmlFor={`prompt-${prompt.key}`}
                      className="text-sm font-medium text-ink"
                    >
                      Optional details (type or record voice note)
                    </label>

                    <button
                      type="button"
                      data-testid={`voice-record-btn-${prompt.key}`}
                      onClick={() =>
                        isThisPromptRecording ? stopRecording() : startRecording(prompt.key)
                      }
                      disabled={isThisPromptTranscribing}
                      className={`px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isThisPromptRecording
                          ? 'bg-danger text-white'
                          : 'bg-accent-soft border border-accent/30 text-accent hover:opacity-90'
                      }`}
                    >
                      {isThisPromptTranscribing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Transcribing...</span>
                        </>
                      ) : isThisPromptRecording ? (
                        <>
                          <MicOff className="w-4 h-4" />
                          <span>Stop ({formatTimer(recordingSeconds)})</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          <span>Record voice note</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Voice Recording Live / Preview Box with Publish & Discard */}
                  {(isThisPromptRecording || draft) && (
                    <div
                      data-testid={`voice-preview-box-${prompt.key}`}
                      className="p-4 rounded-xl bg-accent-soft border border-accent/30 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-accent flex items-center gap-1.5">
                          <Mic className="w-4 h-4" />
                          <span>
                            {isThisPromptRecording
                              ? `Recording live (${formatTimer(recordingSeconds)})...`
                              : 'Voice note preview — review & publish'}
                          </span>
                        </span>
                      </div>

                      {draft?.audioUrl && !isThisPromptRecording && (
                        <audio controls src={draft.audioUrl} className="w-full h-9" />
                      )}

                      <textarea
                        rows={2}
                        value={draft?.transcript || ''}
                        onChange={(e) =>
                          setVoiceDrafts((prev) => ({
                            ...prev,
                            [prompt.key]: {
                              ...(prev[prompt.key] || {}),
                              transcript: e.target.value,
                            },
                          }))
                        }
                        placeholder={
                          isThisPromptRecording
                            ? 'Listening... your spoken words will appear here for review.'
                            : 'Edit your transcribed voice note before publishing...'
                        }
                        className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink text-sm resize-y"
                      />

                      {!isThisPromptRecording && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => discardVoiceDraft(prompt.key)}
                            className="px-3 py-1.5 rounded-xl border border-border bg-bg text-sm font-medium text-muted hover:text-danger flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Discard</span>
                          </button>
                          <button
                            type="button"
                            data-testid={`voice-publish-btn-${prompt.key}`}
                            onClick={() => publishVoiceDraft(prompt.key)}
                            disabled={!draft?.transcript?.trim()}
                            className="px-4 py-1.5 rounded-xl bg-primary text-white text-sm font-medium flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                          >
                            <Send className="w-4 h-4" />
                            <span>Publish to note</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {hasPublishedFeedback && !isThisPromptRecording && (
                    <div className="p-2.5 rounded-xl bg-bg border border-border flex items-center gap-2 text-sm text-success">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Voice note published into your details below.</span>
                    </div>
                  )}

                  <textarea
                    id={`prompt-${prompt.key}`}
                    value={localNotes[prompt.key] || ''}
                    onChange={(e) =>
                      setLocalNotes((prev) => ({ ...prev, [prompt.key]: e.target.value }))
                    }
                    placeholder={prompt.placeholder}
                    rows={2}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink placeholder:text-muted/60 text-sm resize-y"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => navigate('/onboarding/objective')}
            className="px-4 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/onboarding/background')}
              className="px-4 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-muted hover:text-ink cursor-pointer"
            >
              Skip for now
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className="px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-2 transition-opacity cursor-pointer"
            >
              <span>Next: Your background</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

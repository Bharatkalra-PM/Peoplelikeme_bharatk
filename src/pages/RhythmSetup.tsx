import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from '../components/BrandMark';
import { downloadIcsFile, generateIcsContent } from '../lib/calendar';
import { isPodsEnabled } from '../lib/pilotConfig';
import { Video, Download, ArrowRight, Clock, Check } from 'lucide-react';

const GUIDE_SLOT_OPTIONS = [
  'Wednesdays 6:30 PM',
  'Thursdays 7:00 PM',
  'Tuesdays 8:00 PM',
  'Saturdays 10:30 AM',
];

const POD_CALL_OPTIONS = ['Thursdays 7:00 PM', 'Wednesdays 6:30 PM', 'Sundays 11:00 AM'];
const POD_CHECKIN_OPTIONS = ['Tuesdays 1:00 PM', 'Mondays 12:30 PM', 'Fridays 5:00 PM'];

export const RhythmSetup: React.FC = () => {
  const { currentRhythm, updateRhythmSchedule, sessions } = useApp();
  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();

  const [guideSlot, setGuideSlot] = useState(currentRhythm?.guide_slot || 'Wednesdays 6:30 PM');
  const [podCallSlot, setPodCallSlot] = useState('Thursdays 7:00 PM');
  const [podCheckinSlot, setPodCheckinSlot] = useState('Tuesdays 1:00 PM');
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadCalendar = () => {
    const guideSession = sessions.find((s) => s.kind === 'guide') || sessions[0];
    const icsText = generateIcsContent({
      title: guideSession.title,
      description: 'Weekly 30-minute Career Guide conversation on People Like Me (4-week pilot)',
      startsAt: guideSession.starts_at,
      durationMin: guideSession.duration_min,
      videoUrl: guideSession.video_url,
    });
    downloadIcsFile('people-like-me-guide-session', icsText);
    setDownloaded(true);
  };

  const handleFinish = () => {
    updateRhythmSchedule(guideSlot, podCallSlot, podCheckinSlot);
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
      <header className="max-w-2xl mx-auto w-full pt-4">
        <BrandMark />
      </header>

      <main className="max-w-2xl mx-auto w-full py-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-primary text-sm font-medium">
            <Clock className="w-4 h-4" />
            <span>Four-Week Pilot Rhythm</span>
          </div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Set your weekly call rhythm
          </h1>
          <p className="text-base text-muted">
            Confirm your weekly 30-minute Career Guide call time. You can reschedule up to 2 hours before the call.
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Weekly Career Guide Call (30 min)
                </h2>
                <p className="text-sm text-muted">
                  One-on-one session with your Career Guide every week for four weeks
                </p>
              </div>
              <span className="text-sm px-2.5 py-1 rounded-full bg-primary-soft text-primary font-medium shrink-0">
                1:1 Call
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {GUIDE_SLOT_OPTIONS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setGuideSlot(slot)}
                  className={`p-3 rounded-xl text-sm font-medium text-left border transition-colors flex items-center justify-between cursor-pointer ${
                    guideSlot === slot
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-bg border-border text-ink hover:border-primary/50'
                  }`}
                >
                  <span>{slot}</span>
                  {guideSlot === slot && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          {podsEnabled && (
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-ink">Pod Sessions</h2>
                  <p className="text-sm text-muted">A 30-min structured call and a 15-min check-in</p>
                </div>
                <span className="text-sm px-2.5 py-1 rounded-full bg-bg border border-border text-ink font-medium">
                  Pod Group
                </span>
              </div>

              <div className="space-y-3 pt-1 text-sm">
                <div className="space-y-1">
                  <span className="font-medium text-muted">Weekly 30-min Pod Call</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {POD_CALL_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPodCallSlot(opt)}
                        className={`p-2.5 rounded-xl font-medium text-left border transition-colors ${
                          podCallSlot === opt
                            ? 'bg-primary-soft border-primary text-primary'
                            : 'bg-bg border-border text-ink'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 pt-2">
                  <span className="font-medium text-muted">Weekly 15-min Pod Check-in</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {POD_CHECKIN_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPodCheckinSlot(opt)}
                        className={`p-2.5 rounded-xl font-medium text-left border transition-colors ${
                          podCheckinSlot === opt
                            ? 'bg-primary-soft border-primary text-primary'
                            : 'bg-bg border-border text-ink'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">
                  Encrypted Video Room &amp; Calendar Invite
                </p>
                <p className="text-sm text-muted">
                  No software installation required · Reschedule up to 2 hours before call
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadCalendar}
              className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{downloaded ? 'Calendar invite downloaded' : 'Add to calendar (.ics)'}</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleFinish}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-base font-medium flex items-center justify-center gap-2 transition-opacity cursor-pointer"
          >
            <span>Confirm schedule &amp; enter Week 1</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </main>

      <footer className="text-center text-sm text-muted py-4">
        Rescheduling is permitted up to 2 hours before call start time.
      </footer>
    </div>
  );
};

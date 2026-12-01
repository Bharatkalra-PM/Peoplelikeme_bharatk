import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from '../components/BrandMark';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { ArrowRight, Users, CheckCircle2, MapPin } from 'lucide-react';

export const PodIntro: React.FC = () => {
  const { userPod, currentUser, currentMoveProfile, podReadyNotification } = useApp();
  const navigate = useNavigate();

  const peerMembers = (userPod?.members || []).filter(
    (m) => m.user_id !== currentUser?.id
  );
  const membersCount = peerMembers.length + 1;

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
      <header className="max-w-2xl mx-auto w-full pt-4 flex items-center justify-between">
        <BrandMark />
        <Link to="/home" className="text-sm text-muted hover:text-ink">
          Go to Home
        </Link>
      </header>

      <main className="max-w-2xl mx-auto w-full py-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-primary text-sm font-medium">
            <Users className="w-4 h-4" />
            <span>Cohort Ready</span>
          </div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Meet your pod ({membersCount} members)
          </h1>
          <p className="text-base text-muted">
            Peers making a similar career transition at the same stage alongside your 1:1 Career Guide sessions.
          </p>
        </div>

        {podReadyNotification && (
          <div className="p-4 rounded-xl bg-surface border border-border text-success text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{podReadyNotification}</span>
          </div>
        )}

        <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Your Pod Members ({membersCount} joined)
            </h2>
            <Link
              to="/pod"
              className="text-sm font-medium text-primary hover:underline"
            >
              Open full Pod
            </Link>
          </div>

          <div className="divide-y divide-border">
            <div className="py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <InitialsAvatar
                  firstName={currentUser?.first_name || 'You'}
                  lastInitial={currentUser?.last_initial || ''}
                  size="lg"
                />
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {currentUser?.first_name} {currentUser?.last_initial}{' '}
                    <span className="text-sm font-normal text-muted">(You)</span>
                  </p>
                  <p className="text-sm font-medium text-primary">
                    {currentMoveProfile?.from_role || 'Operations Lead'} → {currentMoveProfile?.to_role || 'Product Manager'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary text-sm font-medium">
                Joined
              </span>
            </div>

            {peerMembers.map((member) => (
              <div key={member.user_id} className="py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <InitialsAvatar
                    firstName={member.profile.first_name}
                    lastInitial={member.profile.last_initial}
                    size="lg"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {member.profile.first_name} {member.profile.last_initial}
                      </p>
                      {member.profile.is_sample && (
                        <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-primary-soft text-primary">
                          Demo profile
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-muted">
                      {member.move_line}
                    </p>
                  </div>
                </div>
                <span className="text-sm text-muted flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{member.profile.city}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/pod')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-bg hover:bg-surface text-ink text-sm font-medium cursor-pointer"
          >
            View Pod &amp; Member Profiles
          </button>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center justify-center gap-2 transition-opacity cursor-pointer"
          >
            <span>Continue to Home</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>

      <footer className="text-center text-sm text-muted py-4">
        Privacy rule: No contact details or full last names are exposed without your explicit consent.
      </footer>
    </div>
  );
};

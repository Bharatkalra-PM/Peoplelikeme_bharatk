import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { WhyThisMatchModal } from '../components/WhyThisMatchModal';
import { PodMember } from '../types';
import {
  Heart,
  Send,
  MoreVertical,
  Info,
  Sparkles,
  Users,
  CheckCircle2,
  X,
  Shield,
  Briefcase,
  MapPin,
  Target,
  Award,
  CheckCircle,
  Circle,
  MessageSquare,
} from 'lucide-react';

interface RichPodMemberDetails {
  pod_intro: string;
  years_experience: number;
  from_company_type: string;
  current_focus: string;
  superpower: string;
  weekly_goals: { text: string; status: 'done_reviewed' | 'done' | 'partly' | 'not_yet' }[];
}

const DEFAULT_MEMBER_PROFILES: Record<string, RichPodMemberDetails> = {
  'user-anand': {
    pod_intro:
      'Spent 5 years in B2B Enterprise SaaS Sales in Bengaluru. Moving into B2B Product Management.',
    years_experience: 5,
    from_company_type: 'B2B SaaS Growth Startup',
    current_focus: 'Reframing enterprise deal teardowns into 2 structured product case studies',
    superpower: 'Customer discovery interviews & B2B buyer psychology',
    weekly_goals: [
      { text: 'Complete B2B onboarding PRD case study', status: 'done' },
      { text: 'Speak with 2 fintech PMs from warm network', status: 'done' },
      { text: 'Review pod members’ LinkedIn headline drafts', status: 'partly' },
    ],
  },
  'user-claire': {
    pod_intro:
      '4 years as a mid-market Account Executive at a payments company. Partnered closely with our PM team on merchant checkout friction.',
    years_experience: 4,
    from_company_type: 'Fintech Payments Scaleup',
    current_focus: 'Building a checkout drop-off teardown & practicing product sense prompts',
    superpower: 'Fintech domain workflow & commercial impact sizing',
    weekly_goals: [
      { text: 'Publish checkout flow teardown on Notion portfolio', status: 'done' },
      { text: 'Run 1 mock product sense interview with pod peer', status: 'partly' },
      { text: 'Shortlist 15 Series B/C product teams hiring in Q2', status: 'not_yet' },
    ],
  },
  'user-rohit': {
    pod_intro:
      'Led marketplace supply operations and SQL analytics for 6 years. Transitioning into Core Marketplace PM.',
    years_experience: 6,
    from_company_type: 'Consumer Marketplace',
    current_focus: 'Translating ops automation projects into PM impact bullets on CV',
    superpower: 'SQL funnel analysis, marketplace metrics & experimentation',
    weekly_goals: [
      { text: 'Rewrite resume bullets around product outcomes vs ops tasks', status: 'done' },
      { text: 'Share metric tree template with the pod', status: 'done' },
      { text: 'Send 5 tailored outreach notes to hiring managers', status: 'partly' },
    ],
  },
  'user-priya': {
    pod_intro:
      'Managed enterprise post-sales onboarding and product adoption for 5 years. Moving into Product Management.',
    years_experience: 5,
    from_company_type: 'Enterprise SaaS',
    current_focus: 'Preparing retention & activation product improvement deck for interviews',
    superpower: 'User onboarding, retention loops & stakeholder alignment',
    weekly_goals: [
      { text: 'Draft activation funnel improvement spec with Career Guide', status: 'done' },
      { text: 'Complete mid-week pod check-in & peer CV swap', status: 'done' },
      { text: 'Book 2 informational chats with B2B SaaS PMs', status: 'partly' },
    ],
  },
};

export const Pod: React.FC = () => {
  const {
    userPod,
    podPosts,
    addPodPost,
    toggleCheer,
    currentUser,
    currentMoveProfile,
    currentRhythm,
    sessions,
    goals,
    reachOutPrompts,
    setReportModalUser,
    simulatePodReady,
    podReadyNotification,
  } = useApp();

  const [postBody, setPostBody] = useState('');
  const [isWin, setIsWin] = useState(false);
  const [personalMessageModalUser, setPersonalMessageModalUser] = useState<string | null>(null);
  const [personalMessageText, setPersonalMessageText] = useState('');
  const [sentMessageToast, setSentMessageToast] = useState(false);
  const [selectedMember, setSelectedMember] = useState<PodMember | null>(null);
  const [showWhyMatch, setShowWhyMatch] = useState(false);

  const nextPodSession = sessions.find((s) => s.kind === 'pod_call') || sessions[1];
  const peerMembers = (userPod?.members || []).filter(
    (m) => m.user_id !== currentUser?.id
  );
  const membersCount = peerMembers.length + 1;
  const targetSize = userPod?.target_size || 5;
  const isForming = membersCount < 4;
  const currentWeek = currentRhythm?.week || 1;

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postBody.trim()) return;
    addPodPost(postBody.trim(), isWin);
    setPostBody('');
    setIsWin(false);
  };

  const handleSendPersonalMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personalMessageText.trim()) return;
    setSentMessageToast(true);
    setTimeout(() => {
      setSentMessageToast(false);
      setPersonalMessageModalUser(null);
      setPersonalMessageText('');
    }, 1500);
  };

  const inactivePrompts = reachOutPrompts.filter(
    (p) => p.audience === 'pod' && !p.resolved_at
  );

  const getMemberRichDetails = (member: PodMember): RichPodMemberDetails => {
    const cleanId = member.user_id.replace(/^sample-/, '');
    if (DEFAULT_MEMBER_PROFILES[cleanId]) {
      return DEFAULT_MEMBER_PROFILES[cleanId];
    }
    if (member.user_id === currentUser?.id || member.user_id === 'user-you') {
      return {
        pod_intro:
          currentMoveProfile?.story ||
          `Transitioning via ${member.move_line}. Focused on building weekly momentum and peer feedback.`,
        years_experience: currentMoveProfile?.years_experience || 5,
        from_company_type: currentMoveProfile?.from_company_type || 'Tech & Growth',
        current_focus: `Week ${currentWeek}: Executing weekly goals & 1:1 Career Guide milestones`,
        superpower: `Domain expertise in ${currentMoveProfile?.from_field || 'Operations & Sales'}`,
        weekly_goals:
          goals.length > 0
            ? goals.map((g) => ({ text: g.text, status: g.status }))
            : [
                { text: 'Confirm the first Career Guide conversation', status: 'done' },
                { text: 'Set this week’s goals', status: 'partly' },
              ],
      };
    }
    return {
      pod_intro: `Transitioning via ${member.move_line}. Focused on building weekly momentum and peer feedback.`,
      years_experience: 5,
      from_company_type: 'Growth Startup',
      current_focus: 'Refining role-specific case study and preparing for mock interviews',
      superpower: 'Structured problem solving & peer accountability',
      weekly_goals: [
        { text: 'Complete weekly case study milestone', status: 'done' },
        { text: 'Share 1 win and 1 blocker in pod check-in', status: 'done' },
      ],
    };
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[28px] leading-tight font-semibold text-ink">
              {userPod?.name || 'Your Pod'}
            </h1>
            <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-primary-soft text-primary">
              {membersCount} Active Pod Members
            </span>
          </div>
          <p className="text-sm text-muted mt-0.5">
            Click any pod member below to open their transition profile and weekly goals.
          </p>
        </div>

        <button
          type="button"
          data-testid="pod-why-this-match-btn"
          onClick={() => setShowWhyMatch(true)}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
        >
          <Info className="w-4 h-4 text-primary" />
          <span>Why this match</span>
        </button>
      </div>

      {isForming && (
        <div
          data-testid="pod-page-forming-card"
          className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Users className="w-4 h-4 text-primary" />
              <span>Your pod is forming. {membersCount} of {targetSize} have joined.</span>
            </div>
            <p className="text-sm text-muted">
              You start with your Career Guide alone while your pod fills to 4 members.
            </p>
          </div>
          <button
            type="button"
            onClick={simulatePodReady}
            className="px-4 py-2 rounded-xl border border-primary text-primary text-sm font-medium shrink-0 cursor-pointer"
          >
            Simulate: Pod reaches 4 members
          </button>
        </div>
      )}

      {podReadyNotification && !isForming && (
        <div className="p-4 rounded-xl bg-surface border border-border text-success text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{podReadyNotification}</span>
        </div>
      )}

      {nextPodSession && (
        <div className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium px-2.5 py-0.5 rounded-full bg-primary-soft text-primary">
                Pod call · 30 min
              </span>
              <span className="text-muted">
                {new Date(nextPodSession.starts_at).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
            </div>

            <h2 className="text-base font-semibold text-ink">
              Pod call: share one win and one struggle
            </h2>
          </div>

          <a
            href={nextPodSession.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium transition-opacity"
          >
            Join pod call
          </a>
        </div>
      )}

      {inactivePrompts.length > 0 && (
        <div className="space-y-2">
          {inactivePrompts.map((prompt) => (
            <div
              key={prompt.id}
              className="p-3.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-4 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <InitialsAvatar firstName={prompt.subject_name} lastInitial={prompt.subject_initial} size="sm" />
                <span className="text-ink font-medium">
                  {prompt.subject_name} {prompt.subject_initial} hasn&apos;t posted this week
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPersonalMessageModalUser(`${prompt.subject_name} ${prompt.subject_initial}`)}
                className="px-3 py-1 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-primary cursor-pointer"
              >
                Say hello
              </button>
            </div>
          ))}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Pod Members ({membersCount})
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() =>
              setSelectedMember({
                pod_id: userPod?.id || 'pod-pm-forming',
                user_id: currentUser?.id || 'user-you',
                joined_at: new Date().toISOString(),
                profile: currentUser || {
                  id: 'user-you',
                  role: 'switcher',
                  first_name: 'Bharat',
                  last_initial: 'K.',
                  full_name: 'Bharat K.',
                  email: 'bharatk6325@gmail.com',
                  city: 'Bengaluru',
                  avatar_color: '#5B4BDB',
                  share_contact_with_guide: false,
                  share_contact_with_pod: false,
                  created_at: new Date().toISOString(),
                },
                move_line: `${currentMoveProfile?.from_role || 'Operations Lead'} → ${
                  currentMoveProfile?.to_role || 'Product Manager'
                }`,
              })
            }
            className="text-left bg-surface border border-border hover:border-primary rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2.5 w-full">
              <div className="flex items-center gap-3 min-w-0">
                <InitialsAvatar
                  firstName={currentUser?.first_name || 'You'}
                  lastInitial={currentUser?.last_initial || ''}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {currentUser?.first_name} {currentUser?.last_initial}{' '}
                    <span className="text-muted font-normal">(You)</span>
                  </p>
                  <p className="text-sm text-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{currentUser?.city || 'Bengaluru'}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border space-y-1 w-full text-sm">
              <p className="font-medium text-primary truncate">
                {currentMoveProfile?.from_role || 'Operations'} → {currentMoveProfile?.to_role || 'Product Manager'}
              </p>
            </div>
          </button>

          {peerMembers.map((member) => {
            const details = getMemberRichDetails(member);

            return (
              <div
                key={member.user_id}
                data-testid={`pod-member-card-${member.user_id}`}
                onClick={() => setSelectedMember(member)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedMember(member)}
                className="bg-surface border border-border hover:border-primary rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div className="flex items-center gap-3 min-w-0">
                    <InitialsAvatar
                      firstName={member.profile.first_name}
                      lastInitial={member.profile.last_initial}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {member.profile.first_name} {member.profile.last_initial}
                      </p>
                      <p className="text-sm text-muted flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{member.profile.city} · {details.years_experience}y</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReportModalUser({
                        id: member.user_id,
                        name: `${member.profile.first_name} ${member.profile.last_initial}`,
                      });
                    }}
                    className="p-1 text-muted hover:text-danger cursor-pointer"
                    aria-label={`Report concern regarding ${member.profile.first_name}`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-2 border-t border-border space-y-1 w-full text-sm">
                  <p className="font-medium text-primary truncate">{member.move_line}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Updates &amp; Wins</h2>

        <form onSubmit={handlePostSubmit} className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <textarea
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder="Share an update or a win with your pod..."
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink placeholder:text-muted/60 text-sm resize-none"
          />

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-muted">
              <input
                type="checkbox"
                checked={isWin}
                onChange={(e) => setIsWin(e.target.checked)}
                className="rounded border-border text-primary"
              />
              <span>Mark as a win</span>
            </label>

            <button
              type="submit"
              disabled={!postBody.trim()}
              className="px-5 py-2 rounded-xl border border-primary text-primary hover:bg-primary-soft text-sm font-medium disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Share with pod</span>
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {podPosts.map((post) => (
            <div
              key={post.id}
              className="bg-surface border border-border rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <InitialsAvatar firstName={post.author_name} lastInitial={post.author_initial} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {post.author_name} {post.author_initial}
                    </p>
                    <p className="text-sm text-muted">
                      {new Date(post.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                {post.is_win && (
                  <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-primary-soft text-primary flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Win</span>
                  </span>
                )}
              </div>

              <p className="text-sm text-ink leading-relaxed">{post.body}</p>

              <div className="pt-2 border-t border-border flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleCheer(post.id)}
                  className={`text-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
                    post.cheered_by_me
                      ? 'text-primary font-medium'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.cheered_by_me ? 'fill-current' : ''}`} />
                  <span>{post.cheers_count} {post.cheers_count === 1 ? 'cheer' : 'cheers'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selectedMember && (() => {
        const richDetails = getMemberRichDetails(selectedMember);
        const isCurrentUser =
          selectedMember.user_id === currentUser?.id || selectedMember.user_id === 'user-you';

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40"
            role="dialog"
            aria-modal="true"
            data-testid="pod-member-profile-sheet"
          >
            <div className="w-full max-w-lg bg-bg border border-border rounded-xl p-6 space-y-5 shadow-sm max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
                <div className="flex items-center gap-3.5">
                  <InitialsAvatar
                    firstName={selectedMember.profile.first_name}
                    lastInitial={selectedMember.profile.last_initial}
                    size="xl"
                  />
                  <div>
                    <h3 className="text-[20px] font-semibold text-ink">
                      {selectedMember.profile.first_name} {selectedMember.profile.last_initial}
                    </h3>
                    <p className="text-sm font-medium text-primary mt-0.5">
                      {selectedMember.move_line}
                    </p>
                    <p className="text-sm text-muted flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {selectedMember.profile.city}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        {richDetails.years_experience} yrs exp
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  aria-label="Close member profile"
                  className="p-1.5 rounded-lg border border-border text-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5 text-sm">
                <span className="font-medium text-muted block">About &amp; Shared Pod Intro</span>
                <p className="text-ink leading-relaxed p-3.5 rounded-xl bg-surface border border-border">
                  &ldquo;{richDetails.pod_intro}&rdquo;
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-surface border border-border space-y-1">
                  <span className="font-medium text-primary flex items-center gap-1">
                    <Target className="w-4 h-4" />
                    <span>Current Focus</span>
                  </span>
                  <p className="text-ink">{richDetails.current_focus}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-border space-y-1">
                  <span className="font-medium text-primary flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    <span>Superpower</span>
                  </span>
                  <p className="text-ink">{richDetails.superpower}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <span className="font-medium text-muted block">
                  {selectedMember.profile.first_name}&apos;s Week {currentWeek} Goals
                </span>
                <div className="space-y-2">
                  {richDetails.weekly_goals.map((wg, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-surface border border-border flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        {wg.status === 'done' ? (
                          <CheckCircle className="w-4 h-4 text-success shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-muted shrink-0" />
                        )}
                        <span className="text-ink font-medium">{wg.text}</span>
                      </div>
                      <span className="text-muted capitalize">{wg.status.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface border border-border flex items-center gap-2 text-sm text-muted">
                <Shield className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Email, phone, and employer are kept private by default.
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                {!isCurrentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      const targetName = `${selectedMember.profile.first_name} ${selectedMember.profile.last_initial}`;
                      setSelectedMember(null);
                      setPersonalMessageModalUser(targetName);
                    }}
                    className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-primary flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Send note to {selectedMember.profile.first_name}</span>
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <WhyThisMatchModal
        isOpen={showWhyMatch}
        onClose={() => setShowWhyMatch(false)}
        mode="pod"
        userProfile={currentUser}
        userMove={currentMoveProfile}
        podName={userPod?.name}
        podMembersCount={membersCount}
      />

      {personalMessageModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
          <div className="w-full max-w-md bg-bg border border-border rounded-xl p-6 space-y-4 shadow-sm">
            <h3 className="text-[20px] font-semibold text-ink">
              Say hello to {personalMessageModalUser}
            </h3>
            {sentMessageToast ? (
              <p className="text-sm text-success font-medium py-3">
                Message sent directly to {personalMessageModalUser}.
              </p>
            ) : (
              <form onSubmit={handleSendPersonalMessage} className="space-y-3">
                <textarea
                  value={personalMessageText}
                  onChange={(e) => setPersonalMessageText(e.target.value)}
                  placeholder="Hey, just checking in to see how your week is going..."
                  rows={3}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPersonalMessageModalUser(null)}
                    className="px-4 py-2 rounded-xl border border-border bg-bg text-sm font-medium text-ink cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer"
                  >
                    Send note
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

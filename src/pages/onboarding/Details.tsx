import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OnboardingProgressBar } from '../../components/OnboardingProgressBar';
import { GenderOption } from '../../types';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  Clock,
  Target,
  Users,
  Shield,
  Briefcase,
  UserCheck,
} from 'lucide-react';

const STARTING_ROLE_QUICK_PICKS = [
  { role: 'B2B Sales Lead', field: 'Sales' },
  { role: 'Operations & Delivery', field: 'Operations' },
  { role: 'Software Developer', field: 'Software Engineering' },
  { role: 'Brand / Performance Marketer', field: 'Marketing' },
  { role: 'Psychology / Counsellor', field: 'Psychology' },
  { role: 'School Teacher', field: 'Education & Teaching' },
  { role: 'Mechanical Engineer', field: 'Mechanical Engineering' },
];

const TARGET_ROLE_QUICK_PICKS = [
  'Product Manager',
  'Investment Banking',
  'Law (CLAT or LLB)',
  'Learning and Development',
  'Data Analytics',
  'Product Designer',
];

const POPULAR_CITIES = [
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Pune',
  'Chennai',
  'London',
  'New York',
  'Singapore',
  'Remote',
];

const DEPENDANTS_OPTIONS = ['None', 'Children', 'Elderly parents', 'Partner'];

const PRIORITY_OPTIONS = [
  'Speed to role',
  'Target salary',
  'Domain fit',
  'Work-life balance',
];

const AVAILABILITY_OPTIONS = [
  'Weekday evenings (6:00 PM – 8:00 PM)',
  'Weekday late evenings (8:00 PM – 10:00 PM)',
  'Weekend mornings (9:00 AM – 12:00 PM)',
  'Weekend afternoons (2:00 PM – 5:00 PM)',
  'Weekday lunchtimes (12:30 PM – 2:00 PM)',
];

const COMMON_CONSTRAINTS = [
  'Self-taught domain skills',
  'Notice period: 60 days',
  'Caregiving duties',
  'Target salary parity',
  'Career break / returning',
  'Remote-only transition',
];

const GENDER_OPTIONS: GenderOption[] = [
  'No preference',
  'Female',
  'Male',
  'Non-binary',
];

export const Details: React.FC = () => {
  const { detailChips, setDetailChips, storyAnswers, backgroundInfo } = useApp();
  const navigate = useNavigate();

  const [fromField, setFromField] = useState(
    detailChips.from_field || backgroundInfo.manualIndustry || ''
  );
  const [fromRole, setFromRole] = useState(
    detailChips.from_role ||
      backgroundInfo.manualRole ||
      storyAnswers?.coming_from?.answer || ''
  );
  const [yearsExperience, setYearsExperience] = useState<number>(
    detailChips.years_experience ??
      (backgroundInfo.manualYears ? parseInt(backgroundInfo.manualYears) || 5 : 5)
  );
  const [toRole, setToRole] = useState(
    detailChips.to_role || storyAnswers?.going_to?.answer || ''
  );
  const [city, setCity] = useState(detailChips.city || 'Bengaluru');
  const [priority, setPriority] = useState(detailChips.priority || PRIORITY_OPTIONS[0]);
  const [dependants, setDependants] = useState(detailChips.dependants || 'None');
  const [availability, setAvailability] = useState<string[]>(
    detailChips.availability?.length
      ? detailChips.availability
      : [AVAILABILITY_OPTIONS[0], AVAILABILITY_OPTIONS[2]]
  );
  const [constraints, setConstraints] = useState<string[]>(detailChips.constraints || []);
  const [customConstraint, setCustomConstraint] = useState('');
  const [preferredGender, setPreferredGender] = useState<GenderOption>(
    detailChips.preferred_guide_gender || 'No preference'
  );

  const toggleAvailability = (opt: string) => {
    setAvailability((prev) =>
      prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
    );
  };

  const toggleConstraint = (opt: string) => {
    setConstraints((prev) =>
      prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
    );
  };

  const addCustomConstraint = () => {
    if (customConstraint.trim() && !constraints.includes(customConstraint.trim())) {
      setConstraints((prev) => [...prev, customConstraint.trim()]);
      setCustomConstraint('');
    }
  };

  const handleContinue = () => {
    setDetailChips({
      from_field: fromField,
      from_role: fromRole,
      years_experience: yearsExperience,
      to_role: toRole,
      dependants,
      priority,
      availability,
      city,
      constraints,
      preferred_guide_gender: preferredGender,
    });
    navigate('/onboarding/confirm');
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <OnboardingProgressBar step={3} label="A few details" />

        <div className="space-y-2">
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            A few details
          </h1>
          <p className="text-base text-muted">
            Share your starting field, target field, schedule, and priorities so we match you with the right Career Guide.
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              <span>Your role &amp; target field</span>
            </h2>

            <div className="space-y-2">
              <span className="text-sm font-medium text-muted block">Tap starting field</span>
              <div className="flex flex-wrap gap-2">
                {STARTING_ROLE_QUICK_PICKS.map((item) => {
                  const active = fromRole.toLowerCase() === item.role.toLowerCase();
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => {
                        setFromRole(item.role);
                        setFromField(item.field);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary-soft border-primary text-primary'
                          : 'bg-bg border-border text-ink hover:border-primary/50'
                      }`}
                    >
                      {item.role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-muted block">Tap target field</span>
              <div className="flex flex-wrap gap-2">
                {TARGET_ROLE_QUICK_PICKS.map((target) => {
                  const active = toRole.toLowerCase() === target.toLowerCase();
                  return (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setToRole(target)}
                      className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary-soft border-primary text-primary'
                          : 'bg-bg border-border text-ink hover:border-primary/50'
                      }`}
                    >
                      {target}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
              <div className="space-y-1">
                <label htmlFor="details-industry" className="font-medium text-muted">
                  Starting industry / field
                </label>
                <input
                  id="details-industry"
                  type="text"
                  value={fromField}
                  onChange={(e) => setFromField(e.target.value)}
                  placeholder="e.g. Psychology, Marketing, Teaching"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="details-current-role" className="font-medium text-muted">
                  Current role
                </label>
                <input
                  id="details-current-role"
                  type="text"
                  value={fromRole}
                  onChange={(e) => setFromRole(e.target.value)}
                  placeholder="e.g. Counsellor, Brand Marketer"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="details-years" className="font-medium text-muted">
                  Years of experience
                </label>
                <input
                  id="details-years"
                  type="number"
                  min={0}
                  max={45}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="details-target-role" className="font-medium text-muted">
                  Target role / field
                </label>
                <input
                  id="details-target-role"
                  type="text"
                  value={toRole}
                  onChange={(e) => setToRole(e.target.value)}
                  placeholder="e.g. Law (CLAT or LLB), Data Analytics"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <span>City</span>
              </h2>
              <span className="text-sm text-muted">
                Selected: <strong className="text-ink">{city || 'None'}</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {POPULAR_CITIES.map((c) => {
                const isSelected = city.toLowerCase() === c.toLowerCase();
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-bg border-border text-ink hover:border-primary/50'
                    }`}
                  >
                    {isSelected && <Check className="w-4 h-4" />}
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <label className="text-sm font-medium text-muted">
                Or enter another city:
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Kolkata, Ahmedabad, Remote"
                className="w-full mt-1 px-3.5 py-2 rounded-xl border border-border bg-bg text-ink text-sm"
              />
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <span>What matters most</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {PRIORITY_OPTIONS.map((opt) => {
                const active = priority.toLowerCase().includes(opt.toLowerCase());
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPriority(opt)}
                    className={`p-3 rounded-xl text-sm font-medium text-left border transition-colors cursor-pointer flex items-center justify-between ${
                      active
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-bg border-border text-ink hover:border-primary/50'
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="w-4 h-4 shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-ink flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                <span>When you&apos;re free</span>
              </h2>
              <p className="text-sm text-muted mt-0.5">
                Choose time windows that overlap with Career Guides.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              {AVAILABILITY_OPTIONS.map((opt) => {
                const selected = availability.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleAvailability(opt)}
                    className={`w-full p-3 rounded-xl text-sm font-medium border flex items-center justify-between transition-colors cursor-pointer ${
                      selected
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-bg border-border text-ink hover:border-primary/50'
                    }`}
                  >
                    <span>{opt}</span>
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                        selected ? 'border-primary bg-primary text-white' : 'border-muted'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <span>Who depends on you</span>
            </h2>
            <div className="flex flex-wrap gap-2 pt-1">
              {DEPENDANTS_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDependants(opt)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    dependants === opt
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-bg border-border text-ink hover:border-primary/50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-ink flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-primary" />
                <span>Prefer a Career Guide of a particular gender (optional)</span>
              </h2>
              <p className="text-sm text-muted mt-0.5">
                Used only if you choose a preference.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPreferredGender(g)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    preferredGender === g
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-bg border-border text-ink hover:border-primary/50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span>Specific constraints (optional)</span>
            </h2>
            <div className="flex flex-wrap gap-2 pt-1">
              {COMMON_CONSTRAINTS.map((opt) => {
                const selected = constraints.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleConstraint(opt)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-bg border-border text-ink hover:border-primary/50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={customConstraint}
                onChange={(e) => setCustomConstraint(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && (e.preventDefault(), addCustomConstraint())
                }
                placeholder="Add other constraint..."
                className="flex-1 px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
              />
              <button
                type="button"
                onClick={addCustomConstraint}
                className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => navigate('/onboarding/background')}
            className="px-4 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-2 transition-opacity cursor-pointer"
          >
            <span>Next: Confirm your move</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

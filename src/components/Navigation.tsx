import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';
import { InitialsAvatar } from './InitialsAvatar';
import { GuideChatDrawer } from './GuideChatDrawer';
import { isPodsEnabled } from '../lib/pilotConfig';
import {
  Home,
  Users,
  Compass,
  CheckSquare,
  Settings,
  Inbox,
  Shield,
  LogOut,
  Calendar,
  Database,
  BarChart3,
} from 'lucide-react';

export const Navigation: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, currentRhythm } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();

  const isOnboarding =
    location.pathname === '/' ||
    location.pathname === '/signup' ||
    location.pathname.startsWith('/onboarding') ||
    location.pathname === '/matching' ||
    location.pathname.startsWith('/guides') ||
    location.pathname === '/request-sent' ||
    location.pathname === '/rhythm' ||
    location.pathname === '/pod/intro';

  if (!currentUser || isOnboarding) {
    return <main className="min-h-screen bg-bg text-ink">{children}</main>;
  }

  const isGuide = currentUser.role === 'guide';
  const isAdmin = currentUser.role === 'admin';

  const changerNavItems = [
    { label: 'Home', to: '/home', icon: Home },
    { label: 'My plan', to: '/plan', icon: Calendar },
    ...(podsEnabled ? [{ label: 'Pod', to: '/pod', icon: Users }] : []),
    { label: 'Career Guide', to: '/guide', icon: Compass },
    { label: 'Goals', to: '/goals', icon: CheckSquare },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  const navItems = isGuide
    ? [
        { label: 'Requests', to: '/guide-home', icon: Inbox },
        { label: 'Career Changers', to: '/guide-home/switchers', icon: Users },
        { label: 'Settings', to: '/settings', icon: Settings },
      ]
    : isAdmin
    ? [
        { label: 'Pilot Go/No-Go', to: '/admin/pilot', icon: BarChart3 },
        { label: 'Admin Hub', to: '/admin', icon: Shield },
        { label: 'User Database', to: '/database', icon: Database },
        { label: 'Career Changer View', to: '/home', icon: Home },
        { label: 'Settings', to: '/settings', icon: Settings },
      ]
    : changerNavItems;

  const roleLabel = isGuide ? 'Career Guide' : isAdmin ? 'Admin' : 'Career Changer';

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Main Navigation"
        className="hidden md:flex flex-col w-64 border-r border-border bg-surface p-6 shrink-0 justify-between"
      >
        <div className="space-y-6">
          <div className="pt-1 pb-2">
            <BrandMark linkTo={isGuide ? '/guide-home' : '/home'} />
          </div>

          {/* Current user badge */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-bg border border-border">
            <InitialsAvatar firstName={currentUser.first_name} lastInitial={currentUser.last_initial} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink truncate">
                {currentUser.first_name} {currentUser.last_initial}
              </p>
              <p className="text-sm text-muted truncate">
                {roleLabel}
                {currentRhythm && !isGuide ? ` · Wk ${Math.min(4, currentRhythm.week)}/4` : ''}
              </p>
            </div>
          </div>

          {/* Nav links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-soft text-primary font-semibold'
                        : 'text-muted hover:text-ink hover:bg-bg'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-border space-y-2">
          {!isGuide && (
            <NavLink
              to="/wrap-up"
              className="block text-sm text-muted hover:text-ink px-3 py-1.5"
            >
              4-Week Wrap-up &amp; Month 2
            </NavLink>
          )}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-muted hover:text-danger transition-colors w-full text-left cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8 bg-bg">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-bg">
          <BrandMark linkTo={isGuide ? '/guide-home' : '/home'} />
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="text-sm text-muted hover:text-danger font-medium flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign out</span>
            </button>
            <InitialsAvatar firstName={currentUser.first_name} lastInitial={currentUser.last_initial} size="sm" />
          </div>
        </header>

        <div className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>

      {/* Async Mentor / Career Changer Chat Drawer */}
      <GuideChatDrawer />

      {/* Mobile Bottom Navigation Tabs */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-bg border-t border-border px-2 py-2 flex items-center justify-around"
      >
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'text-primary font-semibold' : 'text-muted'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

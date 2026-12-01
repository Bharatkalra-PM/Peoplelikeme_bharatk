import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Database,
  RefreshCw,
  Download,
  Table,
  Activity,
  Code,
  Search,
  CheckCircle2,
  Eye,
  X,
} from 'lucide-react';

export interface DbUserRecord {
  user_id: string;
  full_name: string;
  email: string;
  role: string;
  city: string;
  otp_skipped?: boolean;
  created_at: string;
  last_login_at: string;
  login_count: number;
  onboarding_completed: boolean;
  from_role: string;
  to_role: string;
  from_field: string;
  years_experience: number;
  priority: string;
  matched_guide: string;
  goals_count: number;
  latest_action: string;
  actions_history: { timestamp: string; action: string; details: string }[];
  raw_state?: any;
}

export interface DbActivityLog {
  log_id: string;
  timestamp: string;
  user_id: string;
  full_name: string;
  email: string;
  role: string;
  action: string;
  details: string;
}

const SQL_SCHEMA_TEXT = `-- People Like Me Production Database Schema (PostgreSQL / Supabase)

CREATE TABLE users (
  user_id VARCHAR(64) PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  otp_skipped BOOLEAN DEFAULT FALSE,
  role VARCHAR(32) NOT NULL DEFAULT 'switcher',
  city VARCHAR(80) DEFAULT 'Bengaluru',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  login_count INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE move_profiles (
  user_id VARCHAR(64) PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  from_role VARCHAR(120) NOT NULL,
  from_field VARCHAR(120) NOT NULL,
  to_role VARCHAR(120) NOT NULL,
  years_experience INTEGER NOT NULL,
  priority VARCHAR(80) DEFAULT 'Speed to role',
  dependants VARCHAR(80) DEFAULT 'None',
  preferred_guide_gender VARCHAR(40) DEFAULT 'No preference',
  story TEXT,
  confirmed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE plan_baselines (
  plan_id VARCHAR(64) PRIMARY KEY,
  switcher_id VARCHAR(64) REFERENCES users(user_id) ON DELETE CASCADE,
  guide_id VARCHAR(64) NOT NULL,
  milestone_target_weeks INTEGER[] NOT NULL,
  planned_goals_per_week JSONB NOT NULL,
  finalised_in_week INTEGER DEFAULT 1,
  updated_in_week INTEGER,
  finalised_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`;

export const DatabaseRecords: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [users, setUsers] = useState<DbUserRecord[]>([]);
  const [logs, setLogs] = useState<DbActivityLog[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'schema'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>(new Date().toLocaleTimeString());
  const [selectedRecord, setSelectedRecord] = useState<DbUserRecord | null>(null);

  const fetchDatabaseRecords = async () => {
    setLoading(true);
    try {
      const localUsersRaw = localStorage.getItem('plm_database_records_v1');
      const localLogsRaw = localStorage.getItem('plm_activity_logs_v1');
      const localUsersMap: Record<string, DbUserRecord> = localUsersRaw
        ? JSON.parse(localUsersRaw)
        : {};
      const localLogs: DbActivityLog[] = localLogsRaw ? JSON.parse(localLogsRaw) : [];

      const res = await fetch('/api/db/records');
      if (res.ok) {
        const data = await res.json();
        const serverUsers: DbUserRecord[] = data.users || [];
        const serverLogs: DbActivityLog[] = data.activity_logs || [];

        const mergedMap = new Map<string, DbUserRecord>();
        for (const u of serverUsers) {
          mergedMap.set(u.email.toLowerCase(), u);
        }
        for (const [emailKey, localU] of Object.entries(localUsersMap)) {
          const existing = mergedMap.get(emailKey);
          if (
            !existing ||
            new Date(localU.last_login_at).getTime() >=
              new Date(existing.last_login_at).getTime()
          ) {
            mergedMap.set(emailKey, {
              ...existing,
              ...localU,
              otp_skipped: Boolean(localU.otp_skipped || existing?.otp_skipped || localU.raw_state?.otp_skipped),
            });
          }
        }

        const combinedUsers = Array.from(mergedMap.values()).sort(
          (a, b) =>
            new Date(b.last_login_at).getTime() - new Date(a.last_login_at).getTime()
        );
        setUsers(combinedUsers);

        const logMap = new Map<string, DbActivityLog>();
        for (const l of [...serverLogs, ...localLogs]) {
          logMap.set(l.log_id, l);
        }
        const combinedLogs = Array.from(logMap.values()).sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setLogs(combinedLogs);
      } else {
        setUsers(
          Object.values(localUsersMap).sort(
            (a, b) =>
              new Date(b.last_login_at).getTime() - new Date(a.last_login_at).getTime()
          )
        );
        setLogs(localLogs);
      }
    } catch {
      const localUsersRaw = localStorage.getItem('plm_database_records_v1');
      const localLogsRaw = localStorage.getItem('plm_activity_logs_v1');
      const localUsersMap: Record<string, DbUserRecord> = localUsersRaw
        ? JSON.parse(localUsersRaw)
        : {};
      const localLogs: DbActivityLog[] = localLogsRaw ? JSON.parse(localLogsRaw) : [];
      setUsers(Object.values(localUsersMap));
      setLogs(localLogs);
    } finally {
      setLoading(false);
      setLastSynced(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    fetchDatabaseRecords();
    const interval = setInterval(fetchDatabaseRecords, 8000);
    return () => clearInterval(interval);
  }, []);

  if (!embedded && currentUser?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-surface border border-border text-danger mx-auto flex items-center justify-center">
          <Database className="w-6 h-6" />
        </div>
        <h1 className="text-[28px] font-semibold text-ink">
          Admin Access Only
        </h1>
        <p className="text-sm text-muted">
          The User Login &amp; Activity Database is restricted to administrators.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/signup?mode=signin')}
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer"
          >
            Sign In as Admin
          </button>
          <Link
            to="/home"
            className="px-5 py-2.5 rounded-xl border border-border bg-bg text-sm font-medium text-ink"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      (u.from_role || '').toLowerCase().includes(q) ||
      (u.to_role || '').toLowerCase().includes(q) ||
      (u.latest_action || '').toLowerCase().includes(q) ||
      (q === 'otp' && (u.otp_skipped || u.raw_state?.otp_skipped))
    );
  });

  const handleExportJson = () => {
    const payload = {
      database: 'people_like_me_prod',
      exported_at: new Date().toISOString(),
      tables: {
        users,
        user_activity_logs: logs,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plm_user_database_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const headers = [
      'user_id',
      'full_name',
      'email',
      'role',
      'otp_skipped',
      'city',
      'login_count',
      'last_login_at',
      'from_role',
      'to_role',
      'years_experience',
      'matched_guide',
      'onboarding_completed',
      'latest_action',
    ];
    const rows = users.map((u) =>
      [
        u.user_id,
        `"${(u.full_name || '').replace(/"/g, '""')}"`,
        u.email,
        u.role,
        Boolean(u.otp_skipped || u.raw_state?.otp_skipped),
        `"${(u.city || '').replace(/"/g, '""')}"`,
        u.login_count,
        u.last_login_at,
        `"${(u.from_role || '').replace(/"/g, '""')}"`,
        `"${(u.to_role || '').replace(/"/g, '""')}"`,
        u.years_experience ?? 0,
        `"${(u.matched_guide || '').replace(/"/g, '""')}"`,
        u.onboarding_completed,
        `"${(u.latest_action || '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plm_users_records_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-6xl mx-auto space-y-6 py-4'}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <Database className="w-4 h-4" />
            <span>Live User Database · Auto-Sync Active</span>
          </div>
          <h2 className="text-[20px] font-semibold text-ink mt-1">
            User Login &amp; Activity Records (Including OTP Status)
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Accounts created via Email OTP or Demo Skip (`otp_skipped = true`), transition profiles, and actions.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={fetchDatabaseRecords}
            className="px-3.5 py-2 rounded-xl bg-primary text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh ({lastSynced})</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <Code className="w-4 h-4" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        <div className="bg-surface border border-border rounded-xl p-4">
          <span className="text-muted font-medium block">Total Users</span>
          <p className="text-[28px] font-semibold text-ink mt-1">{users.length}</p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4">
          <span className="text-muted font-medium block">OTP Skipped (Demo)</span>
          <p className="text-[28px] font-semibold text-ink mt-1">
            {users.filter((u) => u.otp_skipped || u.raw_state?.otp_skipped).length}
          </p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4">
          <span className="text-muted font-medium block">Guide Connections</span>
          <p className="text-[28px] font-semibold text-ink mt-1">
            {users.filter((u) => u.matched_guide && u.matched_guide !== 'Not connected yet').length}
          </p>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4">
          <span className="text-muted font-medium block">Logged Actions</span>
          <p className="text-[28px] font-semibold text-ink mt-1">{logs.length}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-surface p-1 rounded-xl border border-border w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'users'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>users ({users.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>activity_logs ({logs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('schema')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'schema'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>SQL Schema</span>
          </button>
        </div>

        {activeTab === 'users' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, role..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
            />
          </div>
        )}
      </div>

      {activeTab === 'users' && (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-bg border-b border-border text-muted">
                  <th className="py-3 px-4 font-medium">User / Email</th>
                  <th className="py-3 px-3 font-medium">Role &amp; Auth</th>
                  <th className="py-3 px-3 font-medium">Last Login</th>
                  <th className="py-3 px-3 font-medium">Career Move</th>
                  <th className="py-3 px-3 font-medium">Matched Guide</th>
                  <th className="py-3 px-3 font-medium">Latest Action</th>
                  <th className="py-3 px-3 font-medium text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) => {
                  const isOtpSkipped = Boolean(
                    u.otp_skipped ||
                      u.raw_state?.otp_skipped ||
                      (u.latest_action || '').toLowerCase().includes('skip otp')
                  );
                  return (
                    <tr key={u.email} className="hover:bg-bg/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-ink">{u.full_name}</div>
                        <div className="text-sm text-muted font-mono">{u.email}</div>
                      </td>
                      <td className="py-3.5 px-3 space-y-1">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-sm font-medium bg-bg border border-border text-ink capitalize">
                          {u.role}
                        </span>
                        {isOtpSkipped && (
                          <span
                            data-testid={`admin-otp-skipped-${u.email}`}
                            className="block w-fit px-2.5 py-0.5 rounded-full text-sm font-medium bg-bg border border-warning/40 text-warning"
                          >
                            OTP skipped
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap text-muted">
                        <div>{new Date(u.last_login_at).toLocaleString()}</div>
                        <div>Logins: {u.login_count || 1}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        {u.from_role || u.to_role ? (
                          <div>
                            <span className="font-medium text-ink">
                              {u.from_role || 'Current'} → {u.to_role || 'Target'}
                            </span>
                            <div className="text-muted">
                              {u.from_field || 'General'} · {u.years_experience ?? 3} yrs
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted italic">Onboarding</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        {u.matched_guide && u.matched_guide !== 'Not connected yet' ? (
                          <span className="inline-flex items-center gap-1 text-success font-medium">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{u.matched_guide}</span>
                          </span>
                        ) : (
                          <span className="text-muted">Not connected</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 max-w-xs">
                        <div className="font-medium text-ink truncate">
                          {u.latest_action || 'Signed In'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(u)}
                          className="px-3 py-1 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-bg border-b border-border text-muted">
                  <th className="py-3 px-4 font-medium">Timestamp</th>
                  <th className="py-3 px-3 font-medium">User</th>
                  <th className="py-3 px-3 font-medium">Email</th>
                  <th className="py-3 px-3 font-medium">Event</th>
                  <th className="py-3 px-4 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => (
                  <tr key={log.log_id} className="hover:bg-bg/60">
                    <td className="py-3 px-4 font-mono text-muted whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 font-semibold text-ink">{log.full_name}</td>
                    <td className="py-3 px-3 font-mono text-muted">{log.email}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary font-medium text-sm">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-ink">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="bg-surface text-ink border border-border rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-primary">
              Relational Schema Definition (schema.sql)
            </span>
            <span className="text-sm text-muted font-mono">
              PostgreSQL 16 / Supabase RLS
            </span>
          </div>
          <pre className="text-sm font-mono leading-relaxed overflow-x-auto text-ink bg-bg p-4 rounded-xl border border-border">
            {SQL_SCHEMA_TEXT}
          </pre>
        </div>
      )}

      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
          <div className="w-full max-w-2xl bg-bg border border-border rounded-xl p-6 space-y-4 shadow-sm max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <span className="text-sm font-medium text-primary block">
                  Database Record Inspector · public.users
                </span>
                <h3 className="text-[20px] font-semibold text-ink">
                  {selectedRecord.full_name} ({selectedRecord.email})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-lg border border-border text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted">
                User Action History ({selectedRecord.actions_history?.length || 0} events)
              </h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {(selectedRecord.actions_history || []).map((act, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-surface border border-border flex items-start justify-between gap-2 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-ink">{act.action}:</span>{' '}
                      <span className="text-muted">{act.details}</span>
                    </div>
                    <span className="text-sm font-mono text-muted shrink-0">
                      {new Date(act.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted">
                Raw Database Row (JSONB)
              </h4>
              <pre className="text-sm font-mono bg-surface text-ink p-4 rounded-xl border border-border overflow-x-auto max-h-72">
                {JSON.stringify(selectedRecord, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

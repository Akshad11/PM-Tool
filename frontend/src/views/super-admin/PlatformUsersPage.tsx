import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import {
  Users2,
  ShieldCheck,
  Search,
  Plus,
  Mail,
  CheckCircle2,
  KeyRound,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

export const PlatformUsersPage: React.FC = () => {
  const { platformUsers, createPlatformUser, addToast } = useUI();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Super Admin' | 'Platform Admin' | 'Support Admin'>('Platform Admin');

  const filteredUsers = platformUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createPlatformUser({
      name: name.trim(),
      email: email.trim(),
      role,
    });
    setName('');
    setEmail('');
    setIsCreateOpen(false);
    addToast({ title: 'Platform Admin Provisioned', description: `Admin account created for ${email}.`, type: 'success' });
  };

  return (
    <div>
      <PageHeader
        title="Platform Security & Operator Accounts"
        subtitle="Global IAM operators with elevated cluster infrastructure, tenant provisioning, and platform security access."
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Platform Admin
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        {/* Search Bar */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs flex items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-zinc-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search platform operators by name or email..."
              className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-xs text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[650px]">
              <thead>
                  <tr className="bg-zinc-50 dark:bg-slate-800 border-b border-zinc-200 dark:border-slate-800 text-zinc-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Operator Name</th>
                    <th className="py-3 px-4">Global IAM Role</th>
                    <th className="py-3 px-4">Tenant Scope</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Last Activity</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-slate-800">
                {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-zinc-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {user.initials || 'SA'}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-slate-100">{user.name}</div>
                            <div className="text-[11px] text-zinc-500 dark:text-slate-400 font-mono">{user.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded text-[11px]">
                          {user.role}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-zinc-700 dark:text-slate-300 font-mono text-[11px]">
                        {user.tenantAccess === 'ALL' ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">All Tenants (Global)</span>
                        ) : (
                          user.tenantAccess
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {user.status || 'ACTIVE'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-zinc-500 dark:text-slate-400 font-mono text-[11px]">
                        {user.lastActive || 'Just now'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => addToast({ title: 'Access Token Refreshed', description: `Security key rotated for ${user.email}`, type: 'info' })}
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
                        >
                          Rotate Key
                        </button>
                      </td>
                    </tr>
              ))}
                  </tbody>
          </table>
          </div>
        </div>

        {/* Add Platform User Modal */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/70 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Provision Platform Administrator</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Operator Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Liam Vance"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Corporate Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="liam.vance@pulsepm.cloud"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Global Privilege Level</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Super Admin">Super Administrator (Unrestricted)</option>
                    <option value="Platform Admin">Platform Administrator</option>
                    <option value="Support Admin">Support Specialist (Scoped)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-slate-800">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Provision Account
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

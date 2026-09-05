import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { UserPlus, X } from 'lucide-react';
import { Button } from '../common/Button';

export const CreateUserModal: React.FC = () => {
  const { isCreateUserOpen, setIsCreateUserOpen, createUser, roles, teams } = useUI();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(roles[0]?.name || 'Developer');
  const [teamId, setTeamId] = useState(teams[0]?.id || 'team-1');

  if (!isCreateUserOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const parts = name.trim().split(' ');
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';

    await createUser({
      firstName,
      lastName,
      email: email.trim(),
      role,
      teamId,
      status: 'ACTIVE',
    });

    setName('');
    setEmail('');
    setIsCreateUserOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-[8px] shadow-2xl p-4 sm:p-5 space-y-4 animate-in fade-in zoom-in-98 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-zinc-100 text-zinc-800 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">Add Workspace Member</h2>
              <p className="text-[11px] text-zinc-500">Create a new active member profile</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateUserOpen(false)}
            className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-zinc-700 font-semibold mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Jordan Lee"
              className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded-[5px] text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label className="block text-zinc-700 font-semibold mb-1">Work Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="jordan@acme.corp"
              className="w-full px-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded-[5px] text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-700 font-semibold mb-1">Assigned Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-zinc-50 border border-zinc-300 rounded-[5px] text-zinc-900 font-medium focus:outline-none focus:border-zinc-900 cursor-pointer"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-700 font-semibold mb-1">Assigned Team</label>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-zinc-50 border border-zinc-300 rounded-[5px] text-zinc-900 font-medium focus:outline-none focus:border-zinc-900 cursor-pointer"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsCreateUserOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Member
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

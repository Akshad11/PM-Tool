import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

export const InviteUserModal: React.FC = () => {
  const { isInviteUserOpen, setIsInviteUserOpen, inviteUsers, teams, roles } = useUI();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(roles[2]?.name || 'Software Engineer');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [error, setError] = useState('');

  if (!isInviteUserOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please provide both full name and valid work email.');
      return;
    }

    await inviteUsers([email.trim().toLowerCase()], role, teamId);

    setIsInviteUserOpen(false);
  };

  return (
    <Modal
      isOpen={isInviteUserOpen}
      onClose={() => setIsInviteUserOpen(false)}
      title="Invite Team Member"
      description="Send an invitation to join this workspace with assigned team and role permissions."
      size="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={() => setIsInviteUserOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            Send Invitation
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="e.g. Maya Lin"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          autoFocus
        />

        <Input
          label="Work Email"
          type="email"
          placeholder="maya.lin@acme.internal"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
          }}
          error={error}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={roles.map((r) => ({ value: r.name, label: r.name }))}
          />

          <Select
            label="Assigned Team"
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            options={teams.map((t) => ({ value: t.id, label: t.name }))}
          />
        </div>
      </form>
    </Modal>
  );
};

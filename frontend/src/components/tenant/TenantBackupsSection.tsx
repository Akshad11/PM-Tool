import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { TenantBackup } from '@/types';
import {
  ShieldAlert,
  Download,
  RotateCcw,
  Trash2,
  Plus,
  Upload,
  HardDrive,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
  Lock,
  FileCheck,
} from 'lucide-react';

export const TenantBackupsSection: React.FC = () => {
  const {
    activeTenant,
    backups,
    fetchBackups,
    createBackup,
    restoreBackup,
    uploadAndRestoreBackup,
    deleteBackup,
    addToast,
  } = useUI();

  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  // Restore Confirmation Modal
  const [targetBackupForRestore, setTargetBackupForRestore] = useState<TenantBackup | null>(null);
  const [confirmationPhrase, setConfirmationPhrase] = useState('');
  const [restoreError, setRestoreError] = useState('');

  // Upload Snapshot Modal
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadConfirmationPhrase, setUploadConfirmationPhrase] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [copiedChecksum, setCopiedChecksum] = useState<string | null>(null);

  useEffect(() => {
    fetchBackups();
  }, []);

  const expectedPhrase = `RESTORE ${activeTenant.slug.toUpperCase()}`;

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      await createBackup();
    } finally {
      setIsCreating(false);
    }
  };

  const handleInitiateRestore = (backup: TenantBackup) => {
    setTargetBackupForRestore(backup);
    setConfirmationPhrase('');
    setRestoreError('');
  };

  const handleConfirmRestore = async () => {
    if (!targetBackupForRestore) return;
    if (confirmationPhrase.trim().toUpperCase() !== expectedPhrase) {
      setRestoreError(`Phrase must match "${expectedPhrase}" exactly.`);
      return;
    }

    setIsRestoring(true);
    setRestoreError('');
    try {
      await restoreBackup(targetBackupForRestore.id, confirmationPhrase);
      setTargetBackupForRestore(null);
    } catch (err: any) {
      setRestoreError(err.message || 'Restore failed');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleConfirmUploadRestore = async () => {
    if (!selectedFile) {
      setUploadError('Please select a .pmbk backup file.');
      return;
    }
    if (uploadConfirmationPhrase.trim().toUpperCase() !== expectedPhrase) {
      setUploadError(`Phrase must match "${expectedPhrase}" exactly.`);
      return;
    }

    setIsUploading(true);
    setUploadError('');
    try {
      await uploadAndRestoreBackup(selectedFile, uploadConfirmationPhrase);
      setIsUploadModalOpen(false);
      setSelectedFile(null);
    } catch (err: any) {
      setUploadError(err.message || 'Upload restore failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (backupId: string) => {
    setIsDeletingId(backupId);
    try {
      await deleteBackup(backupId);
    } finally {
      setIsDeletingId(null);
    }
  };

  const handleDownload = (backup: TenantBackup) => {
    window.open(`/api/v1/tenant/backups/${backup.id}/download`, '_blank');
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedChecksum(id);
    addToast('Checksum copied to clipboard', 'info');
    setTimeout(() => setCopiedChecksum(null), 2000);
  };

  // Metrics
  const totalSizeBytes = backups.reduce((acc, b) => acc + (b.fileSizeBytes || 0), 0);
  const totalSizeMb = (totalSizeBytes / (1024 * 1024)).toFixed(2);
  const lastBackup = backups[0];

  return (
    <div className="space-y-6">
      {/* ─── SUMMARY CARDS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xs">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-indigo-500" />
            Total Backups
          </div>
          <div className="text-xl font-bold text-zinc-900 dark:text-slate-100 mt-1">
            {backups.length} <span className="text-xs font-normal text-zinc-400">snapshots</span>
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Storage Used: <span className="font-mono font-medium">{totalSizeMb} MB</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xs">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-500" />
            Last Successful Backup
          </div>
          <div className="text-sm font-bold text-zinc-900 dark:text-slate-100 mt-1 truncate">
            {lastBackup
              ? new Date(lastBackup.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'No backups yet'}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1 truncate">
            {lastBackup ? `${(lastBackup.fileSizeBytes / 1024).toFixed(1)} KB · ${lastBackup.backupType}` : 'Create a manual snapshot'}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xs">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            Automated Schedule
          </div>
          <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Daily at 02:00 UTC
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Retention: <span className="font-semibold">Last 30 Days</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xs">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-blue-500" />
            Security & Encryption
          </div>
          <div className="text-sm font-bold text-zinc-900 dark:text-slate-100 mt-1">
            AES-256-GCM
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Cryptographic SHA-256 Integrity
          </div>
        </div>
      </div>

      {/* ─── ACTION BAR ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 p-4 rounded-xl shadow-2xs">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-indigo-500" />
            Workspace Backup Snapshots
          </h3>
          <p className="text-xs text-zinc-500 dark:text-slate-400 mt-0.5">
            Safely export and restore all projects, issues, sprints, teams, and user configurations for{' '}
            <span className="font-semibold">{activeTenant.name}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            onClick={() => fetchBackups()}
          >
            Refresh
          </Button>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => {
              setIsUploadModalOpen(true);
              setSelectedFile(null);
              setUploadConfirmationPhrase('');
              setUploadError('');
            }}
          >
            Upload Backup File
          </Button>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            isLoading={isCreating}
            onClick={handleCreate}
          >
            Create Backup Now
          </Button>
        </div>
      </div>

      {/* ─── BACKUPS TABLE ─── */}
      <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-slate-800 bg-zinc-50/70 dark:bg-slate-950/60 text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Backup Date & File</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Entities Captured</th>
                <th className="py-3 px-4">SHA-256 Checksum</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-slate-800">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-zinc-400 dark:text-slate-500 italic">
                    No backups found for this workspace. Click "Create Backup Now" to capture your first snapshot.
                  </td>
                </tr>
              ) : (
                backups.map((b) => {
                  const sizeKb = (b.fileSizeBytes / 1024).toFixed(1);
                  const counts = b.entityCounts || {};
                  const entitySummary = `${counts.projects || 0} Proj · ${counts.issues || 0} Issues · ${counts.users || 0} Users · ${counts.teams || 0} Teams`;

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-slate-850/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {b.filename}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-0.5">
                          {new Date(b.createdAt).toLocaleString()} · by {b.creatorName || 'System'}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 border border-zinc-200 dark:border-slate-700">
                          {b.backupType}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono font-semibold text-zinc-700 dark:text-slate-300">
                        {sizeKb} KB
                      </td>

                      <td className="py-3 px-4 text-zinc-600 dark:text-slate-400 text-[11px]">
                        {entitySummary}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                          <span>{b.checksumSha256.substring(0, 10)}...</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(b.checksumSha256, b.id)}
                            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-slate-200"
                            title="Copy full SHA-256"
                          >
                            {copiedChecksum === b.id ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border ${
                            b.status === 'COMPLETED'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                              : b.status === 'FAILED'
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                          }`}
                        >
                          {b.status === 'COMPLETED' && <CheckCircle2 className="w-3 h-3" />}
                          {b.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownload(b)}
                            className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-slate-800 text-zinc-600 dark:text-slate-300"
                            title="Download encrypted .pmbk archive"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleInitiateRestore(b)}
                            className="p-1.5 rounded hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-600 dark:text-amber-400"
                            title="Disaster Recovery Restore from snapshot"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={isDeletingId === b.id}
                            onClick={() => handleDelete(b.id)}
                            className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                            title="Delete snapshot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── DISASTER RECOVERY CONFIRMATION MODAL ─── */}
      {targetBackupForRestore && (
        <Modal
          isOpen={Boolean(targetBackupForRestore)}
          onClose={() => setTargetBackupForRestore(null)}
          title="Disaster Recovery: Restore Workspace"
          description="Overwrite existing workspace data with the selected snapshot."
          size="md"
          footer={
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setTargetBackupForRestore(null)}
                disabled={isRestoring}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                isLoading={isRestoring}
                disabled={confirmationPhrase.trim().toUpperCase() !== expectedPhrase || isRestoring}
                onClick={handleConfirmRestore}
              >
                Execute Restore
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-800 dark:text-rose-200 space-y-1">
                <div className="font-bold">CRITICAL DESTRUCTIVE ACTION</div>
                <div>
                  Restoring will atomically roll back all projects, work items, and sprint configurations for{' '}
                  <span className="font-bold">{activeTenant.name}</span> to the state captured on{' '}
                  <span className="font-mono font-bold">
                    {new Date(targetBackupForRestore.createdAt).toLocaleString()}
                  </span>
                  . Any changes created since then will be permanently lost.
                </div>
              </div>
            </div>

            <div className="p-3 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200 dark:border-slate-700 rounded-lg text-xs space-y-1">
              <div className="text-zinc-500">Target Snapshot:</div>
              <div className="font-mono font-bold text-zinc-900 dark:text-slate-100">
                {targetBackupForRestore.filename}
              </div>
              <div className="text-[11px] text-zinc-500">
                Checksum: {targetBackupForRestore.checksumSha256}
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-zinc-700 dark:text-slate-300">
                To confirm, type <span className="font-mono font-bold text-rose-600 select-all">{expectedPhrase}</span> below:
              </label>
              <input
                type="text"
                placeholder={expectedPhrase}
                value={confirmationPhrase}
                onChange={(e) => {
                  setConfirmationPhrase(e.target.value);
                  if (restoreError) setRestoreError('');
                }}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-zinc-300 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
                autoFocus
              />
              {restoreError && <div className="text-[11px] text-rose-600">{restoreError}</div>}
            </div>
          </div>
        </Modal>
      )}

      {/* ─── UPLOAD & RESTORE MODAL ─── */}
      {isUploadModalOpen && (
        <Modal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          title="Upload & Restore Backup Archive"
          description="Upload an external encrypted .pmbk file to restore into this workspace."
          size="md"
          footer={
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsUploadModalOpen(false)}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                isLoading={isUploading}
                disabled={
                  !selectedFile ||
                  uploadConfirmationPhrase.trim().toUpperCase() !== expectedPhrase ||
                  isUploading
                }
                onClick={handleConfirmUploadRestore}
              >
                Upload & Restore
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="border-2 border-dashed border-zinc-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors">
              <input
                type="file"
                accept=".pmbk"
                id="pmbk-upload"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedFile(e.target.files[0]);
                  }
                }}
              />
              <label htmlFor="pmbk-upload" className="cursor-pointer space-y-2 block">
                <Upload className="w-8 h-8 mx-auto text-zinc-400" />
                <div className="text-xs font-semibold text-zinc-800 dark:text-slate-200">
                  {selectedFile ? selectedFile.name : 'Click to select .pmbk backup file'}
                </div>
                <div className="text-[11px] text-zinc-400">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                    : 'Encrypted AES-256-GCM package archives only'}
                </div>
              </label>
            </div>

            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Notice
              </div>
              <div>
                Uploading will decrypt and validate the schema package before replacing active workspace deliverables.
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-zinc-700 dark:text-slate-300">
                To confirm, type <span className="font-mono font-bold text-rose-600 select-all">{expectedPhrase}</span> below:
              </label>
              <input
                type="text"
                placeholder={expectedPhrase}
                value={uploadConfirmationPhrase}
                onChange={(e) => {
                  setUploadConfirmationPhrase(e.target.value);
                  if (uploadError) setUploadError('');
                }}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-zinc-300 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              {uploadError && <div className="text-[11px] text-rose-600">{uploadError}</div>}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};


import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  ShieldCheck,
  Search,
  Download,
  Filter,
  FileSpreadsheet,
  FileCode,
  ShieldAlert,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
} from 'lucide-react';

export const PlatformAuditLogsPage: React.FC = () => {
  const { platformAuditLogs, addToast } = useUI();
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'INFO' | 'WARNING' | 'SECURITY'>('ALL');

  const filteredLogs = useMemo(() => {
    return (platformAuditLogs || []).filter((log) => {
      const matchesSearch =
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.resource && log.resource.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.tenant && log.tenant.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.actor && log.actor.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.details && log.details.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesSeverity = severityFilter === 'ALL' || log.severity === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [platformAuditLogs, searchQuery, severityFilter]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;
    const headers = ['Timestamp', 'Actor', 'Action', 'Resource', 'Tenant', 'Severity', 'IP Address', 'Details'];
    const rows = filteredLogs.map((l) => [
      `"${l.timestamp}"`,
      `"${l.actor || 'System'}"`,
      `"${l.action}"`,
      `"${l.resource || ''}"`,
      `"${l.tenant || 'Global'}"`,
      `"${l.severity || 'INFO'}"`,
      `"${l.ipAddress || '127.0.0.1'}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `platform_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({ title: 'Audit Export Ready', description: 'CSV file downloaded.', type: 'success' });
  };

  // Export to JSON
  const handleExportJSON = () => {
    if (filteredLogs.length === 0) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `platform_audit_logs_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    addToast({ title: 'Audit Export Ready', description: 'JSON compliance file downloaded.', type: 'success' });
  };

  return (
    <div>
      <PageHeader
        title="Platform Security & Compliance Audit Logs"
        subtitle="Immutable platform-wide audit ledger tracking tenant node provisioning, credential rotations, and administrative events."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />}
            >
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJSON}
              leftIcon={<FileCode className="w-3.5 h-3.5 text-blue-400" />}
            >
              Export JSON
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        {/* Filter and Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 p-3.5 rounded-xl shadow-xs">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by action, resource, tenant, actor, or IP address..."
              className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-xs text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['ALL', 'INFO', 'WARNING', 'SECURITY'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${severityFilter === sev
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
                  }`}
              >
                {sev === 'ALL' ? 'All Severities' : sev}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[700px]">
              <thead>
                  <tr className="bg-zinc-50 dark:bg-slate-800 border-b border-zinc-200 dark:border-slate-800 text-zinc-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Event Action & Target</th>
                    <th className="py-3 px-4">Organization Node</th>
                    <th className="py-3 px-4">Actor & Role</th>
                    <th className="py-3 px-4">IP Address</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-slate-800">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-zinc-400 dark:text-slate-500">
                      <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-zinc-400 dark:text-slate-600" />
                      No audit records match the current filter query.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-zinc-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-zinc-900 dark:text-slate-100">{log.action}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-0.5">{log.resource || log.details}</div>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-mono text-xs text-zinc-700 dark:text-slate-300 px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 rounded border border-zinc-200 dark:border-slate-700">
                            {log.tenant || 'Global Platform'}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <div className="text-zinc-900 dark:text-slate-200 font-medium">{log.actor}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-slate-400">{log.actorRole || 'Super Admin'}</div>
                        </td>

                        <td className="py-3 px-4 text-zinc-500 dark:text-slate-400 font-mono text-[11px]">
                          {log.ipAddress || '127.0.0.1'}
                        </td>

                        <td className="py-3 px-4 text-zinc-500 dark:text-slate-400 font-mono text-[11px]">
                          {log.timestamp}
                        </td>

                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            Success
                          </span>
                        </td>
                      </tr>
                      ))
              )}
                    </tbody>
          </table>
          </div>
        </div>
      </div>
    </div>
  );
};

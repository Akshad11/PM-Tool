import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  Building2,
  Plus,
  Search,
  Users,
  HardDrive,
  ExternalLink,
  PowerOff,
  CheckCircle2,
  Filter,
  Layers,
  Globe,
  LogIn,
  UserPlus,
  Shield,
  Mail,
} from 'lucide-react';
import { TenantStatusBadge } from '@/components/common/TenantStatusBadge';

export const TenantsPage: React.FC = () => {
  const {
    tenants,
    navigateTo,
    setSelectedTenantForDetail,
    setIsCreateTenantOpen,
    suspendTenant,
    activateTenant,
    impersonateTenantAdmin,
    setIsProvisionAdminOpen,
    setTargetTenantForAdminProvision,
  } = useUI();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED' | 'TRIAL'>('ALL');
  const [planFilter, setPlanFilter] = useState<string>('ALL');
  const [loggingInTenantId, setLoggingInTenantId] = useState<string | null>(null);

  const filteredTenants = useMemo(() => {
    return tenants.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.domain && t.domain.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.ownerEmail && t.ownerEmail.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      const matchesPlan = planFilter === 'ALL' || t.plan.toLowerCase() === planFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [tenants, searchQuery, statusFilter, planFilter]);

  const handleLoginAsAdmin = async (tenantId: string) => {
    setLoggingInTenantId(tenantId);
    try {
      await impersonateTenantAdmin(tenantId);
    } finally {
      setLoggingInTenantId(null);
    }
  };

  const handleOpenProvisionAdmin = (t: any) => {
    setTargetTenantForAdminProvision(t);
    setIsProvisionAdminOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Tenant Organizations Registry"
        subtitle="Global directory of provisioned enterprise tenant workspaces, database schemas, and SLA quotas."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateTenantOpen(true)}
          >
            Provision Tenant
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 p-3.5 rounded-xl shadow-xs">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by organization name, slug, domain, or owner..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-xs text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {(['ALL', 'ACTIVE', 'SUSPENDED', 'TRIAL'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200 hover:bg-zinc-200/60 dark:hover:bg-slate-750'
                }`}
              >
                {status === 'ALL' ? 'All Statuses' : status}
              </button>
            ))}

            {/* Plan Tier Dropdown */}
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="px-3 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-xs text-zinc-800 dark:text-slate-300 font-medium focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Plans</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Professional">Professional</option>
              <option value="Growth">Growth</option>
              <option value="Starter">Starter</option>
            </select>
          </div>
        </div>

        {/* Tenant Cards Grid */}
        {filteredTenants.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3 shadow-xs">
            <Building2 className="w-10 h-10 text-zinc-400 dark:text-slate-600 mx-auto" />
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-slate-200">No organizations match your filters</h4>
            <p className="text-xs text-zinc-500 dark:text-slate-400 max-w-sm mx-auto">
              Try adjusting your search criteria or create a new tenant workspace using the button above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTenants.map((t) => {
              const userLimit = t.maxUsers || 100;
              const currentUsers = t.userCount || 0;
              const userPercentage = Math.min(100, Math.round((currentUsers / userLimit) * 100));
              const isLoggingIn = loggingInTenantId === t.id;

              return (
                <div
                  key={t.id}
                  className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/50 rounded-xl p-5 space-y-4 transition-all shadow-xs flex flex-col justify-between group"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-bold rounded-xl flex items-center justify-center text-sm shrink-0">
                          {t.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3
                            onClick={() => {
                              setSelectedTenantForDetail(t);
                              navigateTo('super-admin-tenant-detail');
                            }}
                            className="text-base font-semibold text-zinc-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 cursor-pointer transition-colors"
                          >
                            {t.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-slate-400 mt-0.5">
                            <Globe className="w-3 h-3 text-zinc-400 dark:text-slate-500" />
                            <span className="font-mono text-[11px]">{t.domain || `${t.slug}.internal`}</span>
                          </div>
                        </div>
                      </div>
                      <TenantStatusBadge status={t.status} />
                    </div>

                    {/* Tenant Admin Metadata Badge */}
                    <div className="mt-3 px-2.5 py-1.5 bg-zinc-50 dark:bg-slate-850/80 border border-zinc-200 dark:border-slate-800 rounded-lg flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-zinc-700 dark:text-slate-300 truncate">
                        <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="truncate font-medium">
                          {t.ownerName || 'Admin'}: <span className="text-zinc-500 dark:text-slate-400 font-mono text-[11px]">{t.ownerEmail || `${t.slug}@admin`}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenProvisionAdmin(t)}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium shrink-0 ml-2 hover:underline cursor-pointer"
                        title="Provision or Reset Administrator"
                      >
                        Configure
                      </button>
                    </div>

                    {/* Resource Utilization */}
                    <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-slate-800/80 space-y-2">
                      <div className="flex justify-between text-xs text-zinc-500 dark:text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>Seat Capacity</span>
                        </span>
                        <span className="font-mono font-medium text-zinc-800 dark:text-slate-200">
                          {currentUsers} / {userLimit}
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full" style={{ width: `${userPercentage}%` }} />
                      </div>

                      <div className="flex justify-between text-xs text-zinc-500 dark:text-slate-400 pt-1">
                        <span className="flex items-center gap-1.5">
                          <HardDrive className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span>Storage Allocated</span>
                        </span>
                        <span className="font-mono font-medium text-zinc-800 dark:text-slate-200">
                          {t.storageUsedGb || 12.4} GB / {t.storageLimitGb || 250} GB
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-4 border-t border-zinc-100 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 rounded border border-zinc-200 dark:border-slate-700">
                        {t.plan}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {t.status === 'ACTIVE' ? (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => suspendTenant(t.id)}
                            className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                            title="Suspend Tenant"
                          >
                            <PowerOff className="w-3.5 h-3.5" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => activateTenant(t.id)}
                            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            title="Activate Tenant"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => {
                            setSelectedTenantForDetail(t);
                            navigateTo('super-admin-tenant-detail');
                          }}
                          rightIcon={<ExternalLink className="w-3 h-3" />}
                        >
                          Diagnostics
                        </Button>
                      </div>
                    </div>

                    {/* Impersonate Login Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isLoggingIn || t.status === 'SUSPENDED'}
                      onClick={() => handleLoginAsAdmin(t.id)}
                      leftIcon={<LogIn className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                      className="w-full border-blue-200 dark:border-blue-500/30 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold"
                    >
                      {isLoggingIn ? 'Switching Session...' : `Login as Admin (${t.name})`}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};


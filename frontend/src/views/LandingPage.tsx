'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useUI } from '@/context/UIContext';
import {
  Kanban,
  Layers,
  Shield,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  Database,
  Lock,
  Search,
  Sparkles,
  Command,
  ChevronRight,
  LayoutDashboard,
  Building2,
  FileText,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sliders,
  Check,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';

export const LandingPage: React.FC = () => {
  const { navigateTo, loginAs, isLoggedIn, authRole, currentUser } = useUI();
  const [activeTab, setActiveTab] = useState<'sprint' | 'backlog' | 'tenant' | 'rbac'>('sprint');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [isDemoLoading, setIsDemoLoading] = useState<string | null>(null);

  const handleQuickDemo = async (role: 'USER' | 'TENANT_ADMIN' | 'SUPER_ADMIN') => {
    setIsDemoLoading(role);
    try {
      await loginAs(role);
    } finally {
      setIsDemoLoading(null);
    }
  };

  const faqs = [
    {
      q: 'How does multi-tenant data isolation work in PulsePM?',
      a: 'PulsePM enforces tenant isolation at both the middleware and database query layers. Every organization has a unique tenant identifier. All requests require tenant-scoped JWT headers, and queries strictly filter data within the tenant boundary, preventing any cross-tenant data leaks.',
    },
    {
      q: 'Can we define custom roles and granular permission matrices?',
      a: 'Yes. In addition to preset roles (Workspace Admin, Team Lead, Member, Viewer), organization administrators can create custom roles with tailored permission sets across projects, sprints, backlog issues, team management, and audit records.',
    },
    {
      q: 'How do Sprints, Epics, and Subtasks relate?',
      a: 'PulsePM supports full agile hierarchies: Epics represent high-level milestones, issues (Stories, Tasks, Bugs) sit within epics and can be assigned to active or upcoming sprints, and subtasks track granular activities (Development, Testing, Design, DevOps) with individual status and hours estimation.',
    },
    {
      q: 'Is there a Platform Super Admin for managing multiple organizations?',
      a: 'Yes. The Platform Super Admin console provides a centralized dashboard for platform operators to provision new client tenants, inspect platform audit logs, monitor tenant storage and user quotas, and maintain system health.',
    },
    {
      q: 'Can PulsePM be self-hosted or deployed on-premises?',
      a: 'Yes. PulsePM is built on Docker containers with standard NestJS backend and PostgreSQL database, making it straightforward to deploy on your own Kubernetes cluster, AWS ECS, or private server infrastructure.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans selection:bg-indigo-600/30 selection:text-indigo-200">
      {/* Top Header / Navigation */}
      <header className="sticky top-0 z-50 bg-[#090d16]/90 border-b border-slate-800/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                if (isLoggedIn) {
                  navigateTo('dashboard');
                } else {
                  navigateTo('landing');
                }
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md group-hover:bg-indigo-500 transition-colors">
                P
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-base tracking-tight text-white">PulsePM</span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  v1.4
                </span>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-400">
              <a
                href="#features"
                className="px-3 py-1.5 rounded-md hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                Features
              </a>
              <a
                href="#product-preview"
                className="px-3 py-1.5 rounded-md hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                Workflow Tour
              </a>
              <a
                href="#architecture"
                className="px-3 py-1.5 rounded-md hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                Architecture
              </a>
              <a
                href="#editions"
                className="px-3 py-1.5 rounded-md hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                Editions
              </a>
              <a
                href="#faq"
                className="px-3 py-1.5 rounded-md hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                FAQ
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {isLoggedIn ? (
              <Button
                variant="primary"
                onClick={() => {
                  if (authRole === 'SUPER_ADMIN') navigateTo('super-admin-dashboard');
                  else if (authRole === 'TENANT_ADMIN') navigateTo('tenant-admin-dashboard');
                  else navigateTo('dashboard');
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-1.5 px-3.5"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Return to Workspace
              </Button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/admin/login"
                  className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40 border border-emerald-800/60 rounded-md transition-colors"
                >
                  Tenant Admin
                </Link>
                <Link
                  href="/super-admin"
                  className="hidden lg:inline-flex px-3 py-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 hover:bg-amber-950/40 border border-amber-800/60 rounded-md transition-colors"
                >
                  Super Admin
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg shadow-sm transition-colors"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative border-b border-slate-800/80 pt-16 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Status Chip */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700/80 text-slate-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>PulsePM 1.4 Production Ready</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">Multi-Tenant Agile Suite</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
            Project management engineered for teams who ship fast.
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Manage sprint cycles, groom backlogs, isolate organization data across tenants, and enforce granular RBAC permissions. Fast, structured, and free of bloated overhead.
          </p>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-2.5 text-sm rounded-lg shadow-md transition-colors"
            >
              <span>Get Started with Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#product-preview"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-850 hover:border-slate-600 text-slate-200 text-sm font-medium transition-colors"
            >
              Explore Interactive Tour
            </a>
          </div>

          {/* Instant Persona Test-Drive Banner */}
          <div className="pt-6">
            <div className="inline-block p-3 sm:p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-left max-w-2xl w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-semibold text-white tracking-wide uppercase">
                    Instant Demo Test-Drive
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Pre-configured demo database with real projects & tasks
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={Boolean(isDemoLoading)}
                  onClick={() => handleQuickDemo('USER')}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-left transition-colors text-xs group disabled:opacity-60"
                >
                  <div>
                    <div className="font-semibold text-slate-200 group-hover:text-white">Alex Rivera</div>
                    <div className="text-[11px] text-slate-400">Team Member</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                </button>

                <button
                  type="button"
                  disabled={Boolean(isDemoLoading)}
                  onClick={() => handleQuickDemo('TENANT_ADMIN')}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-left transition-colors text-xs group disabled:opacity-60"
                >
                  <div>
                    <div className="font-semibold text-emerald-300 group-hover:text-emerald-200">Sarah Chen</div>
                    <div className="text-[11px] text-slate-400">Workspace Admin</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                </button>

                <button
                  type="button"
                  disabled={Boolean(isDemoLoading)}
                  onClick={() => handleQuickDemo('SUPER_ADMIN')}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-left transition-colors text-xs group disabled:opacity-60"
                >
                  <div>
                    <div className="font-semibold text-amber-300 group-hover:text-amber-200">Root Operator</div>
                    <div className="text-[11px] text-slate-400">Platform Super Admin</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="max-w-5xl mx-auto mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 text-left border-t border-slate-800/80 pt-8">
          <div className="p-3 bg-slate-900/50 border border-slate-800/80 rounded-lg">
            <div className="text-2xl font-bold font-mono text-white">&lt; 50ms</div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">Optimistic UI response</div>
          </div>
          <div className="p-3 bg-slate-900/50 border border-slate-800/80 rounded-lg">
            <div className="text-2xl font-bold font-mono text-emerald-400">100%</div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">Tenant schema isolation</div>
          </div>
          <div className="p-3 bg-slate-900/50 border border-slate-800/80 rounded-lg">
            <div className="text-2xl font-bold font-mono text-indigo-400">Fine-Grained</div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">RBAC permission matrix</div>
          </div>
          <div className="p-3 bg-slate-900/50 border border-slate-800/80 rounded-lg">
            <div className="text-2xl font-bold font-mono text-slate-200">Zero Bloat</div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">Engineered for focus</div>
          </div>
        </div>
      </section>

      {/* Interactive Product Preview / Workflow Tour */}
      <section id="product-preview" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono">
            Interactive Product Tour
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Designed for clarity across every sprint phase
          </h2>
          <p className="text-sm text-slate-400">
            Click between workflow modules to preview how PulsePM keeps your engineering and operations teams aligned.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('sprint')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'sprint'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Active Sprint Board</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('backlog')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'backlog'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Backlog & Planning</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tenant')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'tenant'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Multi-Tenant Governance</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rbac')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
              activeTab === 'rbac'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>RBAC Permission Matrix</span>
          </button>
        </div>

        {/* Mock Application Window Frame */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Window Header */}
          <div className="bg-slate-950/80 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="text-xs font-mono text-slate-400 ml-2">
                acme.pulsepm.internal /{' '}
                {activeTab === 'sprint' && 'sprints/active'}
                {activeTab === 'backlog' && 'backlog/epics'}
                {activeTab === 'tenant' && 'super-admin/tenants'}
                {activeTab === 'rbac' && 'settings/roles-matrix'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px] font-mono">
                <Command className="w-3 h-3" /> K
              </span>
            </div>
          </div>

          {/* Window Body Contents based on activeTab */}
          <div className="p-4 sm:p-6 bg-slate-900/60 min-h-[420px]">
            {activeTab === 'sprint' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      Sprint 14: Core Engine Optimization
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ACTIVE • Day 6 of 14
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Target velocity: 42 points • Completed: 28 points (66%)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-mono">18 issues assigned</span>
                  </div>
                </div>

                {/* 4-column Sprint Board */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  {/* To Do */}
                  <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                      <span>To Do</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">2</span>
                    </div>

                    <div className="p-2.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400 font-semibold">ENG-204</span>
                        <PriorityBadge priority="MEDIUM" />
                      </div>
                      <div className="text-xs font-medium text-slate-200">
                        Implement webhook signature verification
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">3 pts</span>
                        <span className="w-5 h-5 rounded-full bg-indigo-900 text-indigo-200 flex items-center justify-center font-bold text-[9px]">
                          AR
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400 font-semibold">ENG-209</span>
                        <PriorityBadge priority="LOW" />
                      </div>
                      <div className="text-xs font-medium text-slate-200">
                        Add rate-limit header to public health endpoints
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">1 pt</span>
                        <span className="w-5 h-5 rounded-full bg-emerald-900 text-emerald-200 flex items-center justify-center font-bold text-[9px]">
                          SC
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* In Progress */}
                  <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-indigo-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                      <span>In Progress</span>
                      <span className="px-1.5 py-0.5 rounded bg-indigo-950 text-[10px] text-indigo-300 border border-indigo-800">2</span>
                    </div>

                    <div className="p-2.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400 font-semibold">ENG-198</span>
                        <PriorityBadge priority="URGENT" />
                      </div>
                      <div className="text-xs font-medium text-slate-200">
                        Fix database transaction retry lock during batch imports
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">8 pts</span>
                        <span className="w-5 h-5 rounded-full bg-indigo-900 text-indigo-200 flex items-center justify-center font-bold text-[9px]">
                          AR
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400 font-semibold">ENG-201</span>
                        <PriorityBadge priority="HIGH" />
                      </div>
                      <div className="text-xs font-medium text-slate-200">
                        Multi-tenant partition backup cron job configuration
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">5 pts</span>
                        <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 flex items-center justify-center font-bold text-[9px]">
                          MK
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* In Review */}
                  <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                      <span>In Review</span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-950 text-[10px] text-amber-300 border border-amber-800">1</span>
                    </div>

                    <div className="p-2.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400 font-semibold">ENG-195</span>
                        <PriorityBadge priority="HIGH" />
                      </div>
                      <div className="text-xs font-medium text-slate-200">
                        Implement SAML 2.0 IdP metadata validation
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">5 pts</span>
                        <span className="w-5 h-5 rounded-full bg-emerald-900 text-emerald-200 flex items-center justify-center font-bold text-[9px]">
                          SC
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Done */}
                  <div className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                      <span>Done</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-[10px] text-emerald-300 border border-emerald-800">3</span>
                    </div>

                    <div className="p-2.5 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-2 opacity-80">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400 font-semibold line-through">ENG-188</span>
                        <PriorityBadge priority="MEDIUM" />
                      </div>
                      <div className="text-xs font-medium text-slate-300 line-through">
                        Add audit log filter by actor and IP address
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">3 pts</span>
                        <span className="w-5 h-5 rounded-full bg-indigo-900 text-indigo-200 flex items-center justify-center font-bold text-[9px]">
                          AR
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'backlog' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">Backlog Planning & Grooming</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Prioritized by business impact and sprint capacity. Drag issues to plan upcoming cycles.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-indigo-400 bg-indigo-950/50 px-2.5 py-1 rounded border border-indigo-800">
                    Next: Sprint 15 (Planning)
                  </span>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      id: 'ENG-212',
                      title: 'Role-based fine grain permission audit log export to CSV / JSON',
                      epic: 'Security & Compliance',
                      epicColor: 'bg-purple-950 text-purple-300 border-purple-800',
                      priority: 'HIGH' as const,
                      points: 5,
                      assignee: 'Sarah Chen',
                    },
                    {
                      id: 'ENG-215',
                      title: 'Implement Redis caching layer for rapid tenant user resolution',
                      epic: 'Performance Infrastructure',
                      epicColor: 'bg-blue-950 text-blue-300 border-blue-800',
                      priority: 'URGENT' as const,
                      points: 8,
                      assignee: 'Alex Rivera',
                    },
                    {
                      id: 'ENG-218',
                      title: 'Support markdown preview with inline code block styling in issue comments',
                      epic: 'Product Experience',
                      epicColor: 'bg-emerald-950 text-emerald-300 border-emerald-800',
                      priority: 'MEDIUM' as const,
                      points: 3,
                      assignee: 'Maya Patel',
                    },
                    {
                      id: 'ENG-220',
                      title: 'Organization invitation email batching and expiry webhook triggers',
                      epic: 'User Lifecycle',
                      epicColor: 'bg-amber-950 text-amber-300 border-amber-800',
                      priority: 'LOW' as const,
                      points: 2,
                      assignee: 'Unassigned',
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-indigo-400 w-16">{item.id}</span>
                        <div>
                          <div className="text-xs font-semibold text-slate-200">{item.title}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${item.epicColor}`}
                            >
                              {item.epic}
                            </span>
                            <span className="text-[11px] text-slate-400">Assignee: {item.assignee}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <PriorityBadge priority={item.priority} />
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-300">
                          {item.points} pts
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'tenant' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">Multi-Tenant Management Console</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Platform operator view for provisioning, tracking, and isolating enterprise client organizations.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded border border-emerald-800">
                    3 Active Tenants
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      name: 'Acme Technologies',
                      slug: 'acme-technologies',
                      users: '124 / 250',
                      projects: 18,
                      plan: 'Enterprise',
                      status: 'ACTIVE',
                    },
                    {
                      name: 'Starlight Media',
                      slug: 'starlight-media',
                      users: '45 / 100',
                      projects: 8,
                      plan: 'Professional',
                      status: 'ACTIVE',
                    },
                    {
                      name: 'Horizon FinTech',
                      slug: 'horizon-fintech',
                      users: '89 / 150',
                      projects: 12,
                      plan: 'Enterprise',
                      status: 'ACTIVE',
                    },
                  ].map((tenant) => (
                    <div
                      key={tenant.slug}
                      className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-semibold text-white text-xs">{tenant.name}</div>
                          <div className="font-mono text-[10px] text-slate-400">{tenant.slug}.internal</div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono font-semibold">
                          {tenant.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-800/80 pt-2">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Users</div>
                          <div className="font-mono font-medium text-slate-200">{tenant.users}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Projects</div>
                          <div className="font-mono font-medium text-slate-200">{tenant.projects}</div>
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono text-indigo-400">{tenant.plan} Tier</span>
                        <span>Isolated DB Schema</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'rbac' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">Granular Role & Permission Matrix</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Explicit capability rules governing every project action, sprint lifecycle, and user assignment.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                        <th className="py-2 px-3">Permission Area</th>
                        <th className="py-2 px-3 text-center">Super Admin</th>
                        <th className="py-2 px-3 text-center">Workspace Admin</th>
                        <th className="py-2 px-3 text-center">Team Lead</th>
                        <th className="py-2 px-3 text-center">Member</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {[
                        { perm: 'projects.create_and_delete', sa: true, wa: true, tl: false, mem: false },
                        { perm: 'sprints.start_and_complete', sa: true, wa: true, tl: true, mem: false },
                        { perm: 'issues.create_and_reorder', sa: true, wa: true, tl: true, mem: true },
                        { perm: 'roles.modify_permissions', sa: true, wa: true, tl: false, mem: false },
                        { perm: 'platform.tenants_provision', sa: true, wa: false, tl: false, mem: false },
                        { perm: 'audit_logs.view_and_export', sa: true, wa: true, tl: false, mem: false },
                      ].map((row) => (
                        <tr key={row.perm} className="hover:bg-slate-850/50 transition-colors">
                          <td className="py-2.5 px-3 font-medium text-slate-300 font-sans">{row.perm}</td>
                          <td className="py-2.5 px-3 text-center">
                            {row.sa ? <Check className="w-3.5 h-3.5 text-emerald-400 mx-auto" /> : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {row.wa ? <Check className="w-3.5 h-3.5 text-emerald-400 mx-auto" /> : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {row.tl ? <Check className="w-3.5 h-3.5 text-emerald-400 mx-auto" /> : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {row.mem ? <Check className="w-3.5 h-3.5 text-emerald-400 mx-auto" /> : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Concrete Features Grid */}
      <section id="features" className="py-20 border-t border-slate-800/80 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono">
              Core Capabilities
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Practical tools built for engineering workflows
            </h2>
            <p className="text-sm text-slate-400">
              No superfluous decoration or unnecessary steps. Every feature is tuned for rapid project execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-400 flex items-center justify-center">
                <Kanban className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Scrum & Kanban Workflows</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Plan active sprints with point estimates, configure custom workflow stages, and drag issues between boards with instant optimistic updates.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">True Multi-Tenancy</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Strict organization-scoped data isolation. Dedicated workspace admins, custom domains, and isolated team directories for safe multi-client operations.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-purple-950/80 border border-purple-800/80 text-purple-400 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Granular Permission Matrix</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Fine-grained RBAC controls covering project creation, issue transitions, sprint completions, member invitations, and administrative privileges.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-800/80 text-amber-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Hierarchical Subtasks & Epics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Categorize subtasks by activity type (Development, Design, Testing, DevOps), track estimated vs remaining hours, and attach rich discussion threads.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-950/80 border border-blue-800/80 text-blue-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Audit Logging & Governance</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Comprehensive platform audit trails recording user provisioning, role adjustments, tenant configuration updates, and administrative overrides.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center">
                <Command className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Keyboard-First Command Palette</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Open the global command palette anytime with <code className="text-slate-200 bg-slate-800 px-1 py-0.5 rounded font-mono text-[11px]">⌘K</code> to jump between projects, switch tenants, or quickly create tasks without taking hands off the keyboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Security Specs */}
      <section id="architecture" className="py-20 border-t border-slate-800/80 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono">
              System Architecture
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Enterprise security with zero guesswork
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Designed from day one for multi-organization deployments where data isolation, audit compliance, and strict authorization are non-negotiable.
            </p>

            <div className="pt-3 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">Tenant Scoped Routing:</span> Automated tenant header injection and verification on every REST request.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">Cryptographic Session Tokens:</span> Stateless JWT authentication with role claims and instant revocation.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">Tamper-Proof Audit Records:</span> Platform-wide audit table tracking actor identity, resource target, and outcome.
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              Technical Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 uppercase font-mono">Backend Engine</div>
                <div className="text-sm font-semibold text-slate-200">NestJS 11 + TypeORM</div>
                <div className="text-xs text-slate-400">Modular services with tenant guard pipelines</div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 uppercase font-mono">Database Layer</div>
                <div className="text-sm font-semibold text-slate-200">PostgreSQL 16</div>
                <div className="text-xs text-slate-400">Indexed foreign keys with tenant scoping</div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 uppercase font-mono">Frontend Runtime</div>
                <div className="text-sm font-semibold text-slate-200">Next.js 16 (App Router)</div>
                <div className="text-xs text-slate-400">React 19 with TanStack Query caching</div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 uppercase font-mono">API Specification</div>
                <div className="text-sm font-semibold text-slate-200">OpenAPI 3.0 / Swagger</div>
                <div className="text-xs text-slate-400">Self-documenting endpoints with typed DTOs</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editions / Transparent Tiers */}
      <section id="editions" className="py-20 border-t border-slate-800/80 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono">
              Deployment Models
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Straightforward editions for any team size
            </h2>
            <p className="text-sm text-slate-400">
              Deploy internally on your own infrastructure or run as an isolated multi-tenant cloud organization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tier 1 */}
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">Community / Self-Hosted</h3>
                  <div className="text-2xl font-bold text-slate-100 mt-2">Free</div>
                  <p className="text-xs text-slate-400 mt-1">Single organization deployment with full agile tools.</p>
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Unlimited Sprints & Backlog Issues</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Kanban and Scrum Boards</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Preset Roles (Admin, Lead, Member)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Docker Compose Deployment</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center text-xs py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors font-medium"
              >
                Sign In to Workspace
              </Link>
            </div>

            {/* Tier 2: Highlighted */}
            <div className="p-6 rounded-xl bg-slate-900 border-2 border-indigo-600/80 space-y-5 flex flex-col justify-between relative shadow-lg shadow-indigo-950/30">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold tracking-wide uppercase">
                Most Popular
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">Organization Cloud</h3>
                  <div className="text-2xl font-bold text-white mt-2">
                    $12 <span className="text-xs font-normal text-slate-400">/ user / mo</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Multi-team agile management with custom roles and audit logging.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Everything in Community</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Custom Role & Permission Editor</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Multiple Teams with Capacity Points</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Organization Audit Trail (90 days)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Command Palette & Global Search</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white text-xs py-2 rounded-lg font-medium shadow-sm transition-colors"
              >
                Launch Cloud Workspace
              </Link>
            </div>

            {/* Tier 3 */}
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">Enterprise Grid</h3>
                  <div className="text-2xl font-bold text-slate-100 mt-2">Custom</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Dedicated multi-tenant instance for enterprises managing multiple child organizations.
                  </p>
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Full Platform Super Admin Console</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Unlimited Organization Tenants</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Custom Domain & SAML 2.0 / SSO</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Permanent Audit Logs & S3 Exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Dedicated SLA & Priority Support</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/super-admin"
                className="w-full inline-flex items-center justify-center text-xs py-2 rounded-lg border border-amber-800/80 text-amber-300 hover:bg-amber-950/40 font-medium transition-colors"
              >
                Access Platform Console
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 border-t border-slate-800/80 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400 font-mono">
            Questions & Answers
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-400">
            Everything you need to know about PulsePM, tenant security, and system architecture.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={faq.q}
                className="rounded-lg bg-slate-900/80 border border-slate-800 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full p-4 text-left flex items-center justify-between text-sm font-semibold text-slate-200 hover:text-white transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Practical Bottom CTA */}
      <section className="py-16 border-t border-slate-800/80 bg-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Ready to streamline your engineering cycles?
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Log in with your organization workspace or try the live demo with pre-seeded data right now.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-2.5 text-sm rounded-lg shadow-sm transition-colors"
            >
              <span>Sign In to PulsePM</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => handleQuickDemo('TENANT_ADMIN')}
              className="px-5 py-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Test as Workspace Admin (Sarah)
            </button>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070a12] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                P
              </div>
              <span className="font-bold text-sm tracking-tight text-white">PulsePM</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Agile project management and issue tracking with multi-tenant isolation and fine-grained RBAC.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All systems operational</span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-white uppercase font-mono text-[11px] tracking-wider">
              Workspaces
            </div>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/login" className="hover:text-slate-200 transition-colors">
                  Employee & Team Login
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-slate-200 transition-colors">
                  Tenant Admin Portal
                </Link>
              </li>
              <li>
                <Link href="/super-admin" className="hover:text-slate-200 transition-colors">
                  Platform Super Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-white uppercase font-mono text-[11px] tracking-wider">
              Product
            </div>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <a href="#features" className="hover:text-slate-200 transition-colors">
                  Features & Workflow
                </a>
              </li>
              <li>
                <a href="#product-preview" className="hover:text-slate-200 transition-colors">
                  Interactive Board Tour
                </a>
              </li>
              <li>
                <a href="#architecture" className="hover:text-slate-200 transition-colors">
                  Security & Architecture
                </a>
              </li>
              <li>
                <a href="#editions" className="hover:text-slate-200 transition-colors">
                  Deployment Editions
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-white uppercase font-mono text-[11px] tracking-wider">
              System Specs
            </div>
            <div className="text-[11px] text-slate-400 space-y-1 font-mono">
              <div>API: REST / OpenAPI 3.0</div>
              <div>Auth: JWT + Tenant-Scoped</div>
              <div>Database: PostgreSQL 16</div>
              <div>Architecture: Multi-Tenant Schema</div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-slate-850 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-4">
          <div>© {new Date().getFullYear()} PulsePM. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <a href="#privacy" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#terms" className="hover:text-slate-300">Terms of Service</a>
            <a href="#security" className="hover:text-slate-300">Security Whitepaper</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

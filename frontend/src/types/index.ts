export type Priority = 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';

export type IssueStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'CANCELLED' | 'COMPLETED';

export type IssueType = 'FEATURE' | 'EPIC' | 'STORY' | 'TASK' | 'BUG';

export type AuthRole = 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'USER';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  roleId?: string;
  teamId: string;
  status: 'ACTIVE' | 'INVITED' | 'INACTIVE';
  lastActivity: string;
  initials: string;
  createdAt?: string;
  title?: string;
  jobTitle?: string;
  department?: string;
  tenantId?: string | null;
  authRole?: AuthRole;
  permissions?: string[];
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Platform Admin' | 'Support Admin';
  status: 'ACTIVE' | 'SUSPENDED' | 'INVITED';
  tenantAccess: 'ALL' | 'SCOPED' | 'READ_ONLY';
  lastActive: string;
  createdAt: string;
  initials: string;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  leadId: string;
  lead?: { id: string; name: string; email: string; avatar?: string };
  memberIds: string[];
  members?: { id: string; name: string; email: string; avatar?: string; jobTitle?: string }[];
  projectIds: string[];
  projects?: { id: string; name: string; key: string }[];
  capacityPoints: number;
}

export interface Epic {
  id: string;
  key: string;
  title: string;
  color: string;
  projectId: string;
  status: IssueStatus;
}

export type SubtaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'BLOCKED';

export type SubtaskActivityType = 'Development' | 'Design' | 'Testing' | 'DevOps' | 'Documentation';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  status?: SubtaskStatus;
  activityType?: SubtaskActivityType | string;
  estimatedHours?: number;
  remainingHours?: number;
  assigneeId?: string | null;
  order?: number;
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  userId: string;
  action: string;
  target?: string;
  timestamp: string;
}

export interface Issue {
  id: string;
  key: string;
  title: string;
  description: string;
  type: IssueType;
  status: IssueStatus;
  priority: Priority;
  projectId: string;
  sprintId?: string | null;
  epicId?: string | null;
  parentId?: string | null;
  parent?: { id: string; key: string; title: string; type: IssueType; status?: IssueStatus } | null;
  children?: Issue[];
  assigneeId?: string | null;
  reporterId: string;
  storyPoints?: number;
  originalEstimateHours?: number;
  remainingHours?: number;
  completedHours?: number;
  position?: number;
  labels: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  subtasks: Subtask[];
  comments: Comment[];
  activities: ActivityItem[];
}

export type SprintStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  status: SprintStatus;
  startDate?: string;
  endDate?: string;
  velocity?: number;
  totalPoints: number;
  completedPoints: number;
}

export interface Project {
  id: string;
  key: string;
  name: string;
  description: string;
  ownerId: string;
  leadName?: string;
  status: 'ACTIVE' | 'ON_TRACK' | 'AT_RISK' | 'PAUSED' | 'COMPLETED';
  teamId: string;
  team?: { id: string; name: string } | null;
  category: 'INFRASTRUCTURE' | 'PRODUCT' | 'MOBILE' | 'INTERNAL';
  createdAt: string;
  members?: Array<{ id: string; name?: string; email?: string; avatar?: string; role?: string; jobTitle?: string }>;
  memberIds?: string[];
  directMemberIds?: string[];
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: 'ENTERPRISE' | 'PRO' | 'STARTER' | 'GROWTH';
  logoText: string;
  domain: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  type: 'MENTION' | 'ASSIGNMENT' | 'SPRINT' | 'SYSTEM';
  issueKey?: string;
  actorId?: string;
}

export type TenantStatus = 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'INACTIVE' | 'HEALTHY' | 'DEGRADED';
export type TenantPlan = 'Enterprise' | 'Professional' | 'Growth' | 'Starter' | 'Free' | 'ENTERPRISE' | 'GROWTH' | 'STANDARD' | 'PRO';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string;
  plan: TenantPlan;
  status: TenantStatus;
  ownerName: string;
  ownerEmail: string;
  timezone: string;
  userCount: number;
  maxUsers?: number;
  projectCount: number;
  teamCount: number;
  storageUsedGb: number;
  storageLimitGb: number;
  monthlyActiveUsers: number;
  createdAt: string;
  lastActivity: string;
  billingCycle?: 'Monthly' | 'Annual';
  mfaEnforced?: boolean;
  ssoEnabled?: boolean;
}

export interface TenantBackup {
  id: string;
  tenantId: string;
  createdById?: string | null;
  filename: string;
  fileSizeBytes: number;
  checksumSha256: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'RESTORING';
  backupType: 'MANUAL' | 'SCHEDULED_DAILY' | 'SCHEDULED_WEEKLY';
  version: string;
  entityCounts: Record<string, number>;
  errorMessage?: string | null;
  createdAt: string;
  completedAt?: string | null;
  creatorName?: string;
}

export interface PlatformAuditLog {
  id: string;
  timestamp: string;
  actor: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resource: string;
  tenant: string;
  tenantId?: string;
  ipAddress: string;
  status: 'Success' | 'Failure' | 'Warning';
  severity: 'INFO' | 'WARNING' | 'SECURITY';
  details?: string;
}

export type AuditLog = PlatformAuditLog;

export interface RolePermission {
  module: string;
  resource?: string;
  read: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

export interface RoleDef {
  id: string;
  name: string;
  code?: string;
  description: string;
  isSystem: boolean;
  userCount: number;
  permissions: RolePermission[];
}

export interface TenantAdminUser {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  tenantStatus: string;
  name: string;
  email: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  permissions: string[];
}

export interface PlatformPermissionDef {
  code: string;
  module: string;
  action: string;
  name: string;
  description: string;
}

export interface GlobalSeedRole {
  id: string;
  name: string;
  displayName: string;
  description: string;
  isSystem: boolean;
  tenantId: string | null;
  permissions: string[];
  userCount?: number;
}

export type PageId =
  // User pages
  | 'dashboard'
  | 'my-work'
  | 'projects'
  | 'project-overview'
  | 'backlog'
  | 'estimation'
  | 'board'
  | 'sprints'
  | 'issues'
  | 'teams'
  | 'reports'
  | 'user-settings'
  // Tenant Admin pages
  | 'tenant-admin-dashboard'
  | 'tenant-admin-users'
  | 'tenant-admin-user-detail'
  | 'tenant-admin-roles'
  | 'tenant-admin-role-detail'
  | 'tenant-admin-invitations'
  | 'tenant-admin-settings'
  // Super Admin pages
  | 'super-admin-dashboard'
  | 'super-admin-tenants'
  | 'super-admin-tenant-detail'
  | 'super-admin-users'
  | 'super-admin-admin-users'
  | 'super-admin-roles-permissions'
  | 'super-admin-audit-logs'
  | 'super-admin-settings'
  // Legacy alias
  | 'super-admin'
  | 'users'
  | 'tenants'
  | 'roles'
  | 'settings'
  // Public pages
  | 'landing'
  // Auth pages
  | 'login'
  | 'tenant-admin-login'
  | 'super-admin-login'
  // System pages
  | 'not-found'
  | 'not-authorized';

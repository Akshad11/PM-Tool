export const PermissionRegistry = {
  USER: {
    VIEW: 'user.view',
    MANAGE: 'user.manage',
  },
  ROLE: {
    VIEW: 'role.view',
    MANAGE: 'role.manage',
  },
  PROJECT: {
    VIEW: 'project.view',
    CREATE: 'project.create',
    UPDATE: 'project.update',
    DELETE: 'project.delete',
  },
  ISSUE: {
    VIEW: 'issue.view',
    CREATE: 'issue.create',
    UPDATE: 'issue.update',
    EDIT_OWN: 'issue.edit_own',
    EDIT_ALL: 'issue.edit_all',
    ASSIGN: 'issue.assign',
    DELETE: 'issue.delete',
  },
  SPRINT: {
    VIEW: 'sprint.view',
    MANAGE: 'sprint.manage',
  },
  FEATURE: {
    VIEW: 'feature.view',
    CREATE: 'feature.create',
    UPDATE: 'feature.update',
    DELETE: 'feature.delete',
  },
  AUDIT: {
    VIEW: 'audit.view',
    EXPORT: 'audit.export',
  },
  SETTINGS: {
    UPDATE: 'settings.update',
  },
  TENANT: {
    UPDATE: 'tenant.update',
    BILLING: 'tenant.billing',
    BACKUP: 'tenant.backup',
    RESTORE: 'tenant.restore',
  },
};

export type SystemPermission =
  | 'user.view'
  | 'user.manage'
  | 'role.view'
  | 'role.manage'
  | 'project.view'
  | 'project.create'
  | 'project.update'
  | 'project.delete'
  | 'issue.view'
  | 'issue.create'
  | 'issue.update'
  | 'issue.edit_own'
  | 'issue.edit_all'
  | 'issue.assign'
  | 'issue.delete'
  | 'sprint.view'
  | 'sprint.manage'
  | 'feature.view'
  | 'feature.create'
  | 'feature.update'
  | 'feature.delete'
  | 'audit.view'
  | 'audit.export'
  | 'settings.update'
  | 'tenant.update'
  | 'tenant.billing'
  | 'tenant.backup'
  | 'tenant.restore';

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import * as crypto from 'crypto';
import * as zlib from 'zlib';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);
  private readonly backupBaseDir: string;
  private readonly encryptionKey: Buffer;

  constructor(private readonly db: DatabaseService) {
    this.backupBaseDir =
      process.env.BACKUP_DIR || path.join(process.cwd(), 'data', 'backups');
    if (!fs.existsSync(this.backupBaseDir)) {
      fs.mkdirSync(this.backupBaseDir, { recursive: true });
    }

    const secret =
      process.env.BACKUP_SECRET ||
      process.env.JWT_SECRET ||
      'pm-tool-enterprise-backup-master-key-32';
    this.encryptionKey = crypto.scryptSync(secret, 'salt-pmtool-backups', 32);
  }

  async checkUserIsAdmin(userId: string, tenantId?: string): Promise<boolean> {
    const userRoles = await this.db.userRole.findMany({
      where: { userId },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    for (const ur of userRoles) {
      const code = (ur.role.code || '').toLowerCase();
      const name = (ur.role.name || '').toLowerCase();
      if (
        code.includes('admin') ||
        name.includes('admin') ||
        code.includes('owner') ||
        name.includes('owner')
      ) {
        return true;
      }
      for (const rp of ur.role.rolePermissions) {
        if (
          rp.permission.code === 'tenant.backup' ||
          rp.permission.code === 'tenant.restore' ||
          rp.permission.code === 'tenant.update'
        ) {
          return true;
        }
      }
    }

    if (tenantId) {
      const tenant = await this.db.tenant.findUnique({
        where: { id: tenantId },
        select: { ownerEmail: true },
      });
      const user = await this.db.user.findUnique({
        where: { id: userId },
        select: { email: true },
      });
      if (tenant && user && tenant.ownerEmail === user.email) {
        return true;
      }
    }

    return false;
  }

  private encryptBuffer(data: Buffer): Buffer {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
    const tag = cipher.getAuthTag();
    // Format: 16 bytes IV + 16 bytes Tag + Encrypted ciphertext
    return Buffer.concat([iv, tag, encrypted]);
  }

  private decryptBuffer(encryptedBuffer: Buffer): Buffer {
    if (encryptedBuffer.length < 32) {
      throw new BadRequestException('Corrupted or invalid backup file');
    }
    const iv = encryptedBuffer.subarray(0, 16);
    const tag = encryptedBuffer.subarray(16, 32);
    const ciphertext = encryptedBuffer.subarray(32);

    const decipher = crypto.createDecipheriv('aes-256-gcm', this.encryptionKey, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  }

  async findAll(tenantId: string) {
    const backups = await this.db.tenantBackup.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return backups.map((b) => ({
      id: b.id,
      tenantId: b.tenantId,
      filename: b.filename,
      fileSizeBytes: Number(b.fileSizeBytes),
      checksumSha256: b.checksumSha256,
      status: b.status,
      backupType: b.backupType,
      version: b.version,
      entityCounts: b.entityCounts,
      errorMessage: b.errorMessage,
      createdAt: b.createdAt.toISOString(),
      completedAt: b.completedAt?.toISOString() || null,
      creatorName: b.createdBy?.name || b.createdBy?.email || 'System',
    }));
  }

  async createBackup(
    tenantId: string,
    userId: string,
    backupType: 'MANUAL' | 'SCHEDULED_DAILY' | 'SCHEDULED_WEEKLY' = 'MANUAL',
  ) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const tenantDir = path.join(this.backupBaseDir, tenantId);
    if (!fs.existsSync(tenantDir)) {
      fs.mkdirSync(tenantDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup-${tenant.slug}-${timestamp}.pmbk`;
    const storagePath = path.join(tenantDir, filename);

    const backupRecord = await this.db.tenantBackup.create({
      data: {
        tenantId,
        createdById: userId,
        filename,
        storagePath,
        status: 'PROCESSING',
        backupType,
        checksumSha256: 'pending',
      },
    });

    try {
      // ─── 1. Scoped Relational Extraction ───
      const [
        roles,
        users,
        teams,
        projects,
        epics,
        sprints,
        issues,
        invitations,
        settings,
      ] = await Promise.all([
        this.db.role.findMany({ where: { tenantId } }),
        this.db.user.findMany({ where: { tenantId } }),
        this.db.team.findMany({ where: { tenantId } }),
        this.db.project.findMany({ where: { tenantId } }),
        this.db.epic.findMany({ where: { tenantId } }),
        this.db.sprint.findMany({ where: { tenantId } }),
        this.db.issue.findMany({ where: { tenantId } }),
        this.db.tenantInvitation.findMany({ where: { tenantId } }),
        this.db.tenantSetting.findMany({ where: { tenantId } }),
      ]);

      const roleIds = roles.map((r) => r.id);
      const rolePermissions = roleIds.length > 0
        ? await this.db.rolePermission.findMany({ where: { roleId: { in: roleIds } } })
        : [];

      const userIds = users.map((u) => u.id);
      const userRoles = userIds.length > 0
        ? await this.db.userRole.findMany({ where: { userId: { in: userIds } } })
        : [];

      const teamIds = teams.map((t) => t.id);
      const teamMembers = teamIds.length > 0
        ? await this.db.teamMember.findMany({ where: { teamId: { in: teamIds } } })
        : [];

      const projectIds = projects.map((p) => p.id);
      const projectMembers = projectIds.length > 0
        ? await this.db.projectMember.findMany({ where: { projectId: { in: projectIds } } })
        : [];

      const issueIds = issues.map((i) => i.id);
      const issueSubtasks = issueIds.length > 0
        ? await this.db.issueSubtask.findMany({ where: { issueId: { in: issueIds } } })
        : [];
      const comments = issueIds.length > 0
        ? await this.db.comment.findMany({ where: { issueId: { in: issueIds } } })
        : [];
      const activities = issueIds.length > 0
        ? await this.db.issueActivity.findMany({ where: { issueId: { in: issueIds } } })
        : [];

      const entityCounts = {
        roles: roles.length,
        users: users.length,
        teams: teams.length,
        projects: projects.length,
        epics: epics.length,
        sprints: sprints.length,
        issues: issues.length,
        subtasks: issueSubtasks.length,
        comments: comments.length,
      };

      const manifest = {
        version: '1.0.0',
        tenantId,
        tenantSlug: tenant.slug,
        tenantName: tenant.name,
        exportedAt: new Date().toISOString(),
        backupType,
        entityCounts,
      };

      const snapshotPayload = {
        manifest,
        data: {
          tenant,
          roles,
          rolePermissions,
          users,
          userRoles,
          teams,
          teamMembers,
          projects,
          projectMembers,
          epics,
          sprints,
          issues,
          issueSubtasks,
          comments,
          activities,
          invitations,
          settings,
        },
      };

      // ─── 2. Compression & AES-256-GCM Encryption ───
      const jsonBuffer = Buffer.from(JSON.stringify(snapshotPayload));
      const compressedBuffer = zlib.gzipSync(jsonBuffer);
      const encryptedBuffer = this.encryptBuffer(compressedBuffer);

      // Compute SHA-256 Checksum
      const checksumSha256 = crypto
        .createHash('sha256')
        .update(encryptedBuffer)
        .digest('hex');

      fs.writeFileSync(storagePath, encryptedBuffer);

      // ─── 3. Update Record ───
      const updated = await this.db.tenantBackup.update({
        where: { id: backupRecord.id },
        data: {
          status: 'COMPLETED',
          fileSizeBytes: BigInt(encryptedBuffer.length),
          checksumSha256,
          entityCounts,
          completedAt: new Date(),
        },
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
        },
      });

      // Audit Log
      await this.db.auditLog.create({
        data: {
          tenantId,
          action: 'tenant.backup.created',
          resource: 'TenantBackup',
          resourceId: updated.id,
          correlationId: crypto.randomUUID(),
          newValues: { filename, size: encryptedBuffer.length, entityCounts },
        },
      });

      return {
        id: updated.id,
        tenantId: updated.tenantId,
        filename: updated.filename,
        fileSizeBytes: Number(updated.fileSizeBytes),
        checksumSha256: updated.checksumSha256,
        status: updated.status,
        backupType: updated.backupType,
        version: updated.version,
        entityCounts: updated.entityCounts,
        createdAt: updated.createdAt.toISOString(),
        completedAt: updated.completedAt?.toISOString(),
        creatorName: updated.createdBy?.name || updated.createdBy?.email || 'User',
      };
    } catch (err: any) {
      this.logger.error(`Backup failed for tenant ${tenantId}: ${err.message}`, err.stack);
      await this.db.tenantBackup.update({
        where: { id: backupRecord.id },
        data: {
          status: 'FAILED',
          errorMessage: err.message || 'Unknown backup failure',
        },
      });
      throw err;
    }
  }

  async getBackupFile(tenantId: string, backupId: string) {
    const backup = await this.db.tenantBackup.findFirst({
      where: { id: backupId, tenantId },
    });
    if (!backup) throw new NotFoundException('Backup archive not found');

    if (!fs.existsSync(backup.storagePath)) {
      throw new NotFoundException('Physical backup file missing from storage');
    }

    return {
      storagePath: backup.storagePath,
      filename: backup.filename,
    };
  }

  async restoreBackup(
    tenantId: string,
    userId: string,
    backupId: string,
    confirmationPhrase: string,
  ) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const expectedPhrase = `RESTORE ${tenant.slug.toUpperCase()}`;
    if (!confirmationPhrase || confirmationPhrase.trim().toUpperCase() !== expectedPhrase) {
      throw new BadRequestException(
        `Confirmation mismatch. You must explicitly type "${expectedPhrase}" to initiate disaster recovery restore.`,
      );
    }

    const backup = await this.db.tenantBackup.findFirst({
      where: { id: backupId, tenantId },
    });
    if (!backup) throw new NotFoundException('Backup snapshot not found');

    if (!fs.existsSync(backup.storagePath)) {
      throw new NotFoundException('Physical backup archive is missing');
    }

    const encryptedBuffer = fs.readFileSync(backup.storagePath);

    // Verify SHA-256 Checksum
    const currentSha256 = crypto
      .createHash('sha256')
      .update(encryptedBuffer)
      .digest('hex');

    if (currentSha256 !== backup.checksumSha256) {
      throw new BadRequestException('Cryptographic integrity failure: Checksum mismatch');
    }

    // Decrypt and decompress
    const compressedBuffer = this.decryptBuffer(encryptedBuffer);
    const jsonBuffer = zlib.gunzipSync(compressedBuffer);
    const snapshot = JSON.parse(jsonBuffer.toString('utf-8'));

    if (!snapshot.manifest || !snapshot.data) {
      throw new BadRequestException('Invalid snapshot schema format');
    }

    return this.executeTransactionalRestore(tenantId, userId, snapshot);
  }

  async uploadAndRestore(
    tenantId: string,
    userId: string,
    fileBuffer: Buffer,
    confirmationPhrase: string,
  ) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const expectedPhrase = `RESTORE ${tenant.slug.toUpperCase()}`;
    if (!confirmationPhrase || confirmationPhrase.trim().toUpperCase() !== expectedPhrase) {
      throw new BadRequestException(
        `Confirmation mismatch. You must explicitly type "${expectedPhrase}" to initiate restore.`,
      );
    }

    // Decrypt and decompress
    const compressedBuffer = this.decryptBuffer(fileBuffer);
    const jsonBuffer = zlib.gunzipSync(compressedBuffer);
    const snapshot = JSON.parse(jsonBuffer.toString('utf-8'));

    if (!snapshot.manifest || !snapshot.data) {
      throw new BadRequestException('Invalid snapshot package structure');
    }

    return this.executeTransactionalRestore(tenantId, userId, snapshot);
  }

  private async executeTransactionalRestore(
    tenantId: string,
    userId: string,
    snapshot: any,
  ) {
    const startTime = Date.now();
    const { data } = snapshot;

    this.logger.log(`Beginning atomic restore transaction for tenant ${tenantId}...`);

    const client = (this.db as any).raw || this.db;
    await client.$transaction(
      async (tx: any) => {
        // 1. Lock tenant into MAINTENANCE mode
        await tx.tenant.update({
          where: { id: tenantId },
          data: { status: 'MAINTENANCE' },
        });

        // 2. Cascade delete existing records in safe foreign key reverse order
        await tx.comment.deleteMany({ where: { issue: { tenantId } } });
        await tx.issueActivity.deleteMany({ where: { issue: { tenantId } } });
        await tx.issueSubtask.deleteMany({ where: { issue: { tenantId } } });
        await tx.issue.deleteMany({ where: { tenantId } });
        await tx.sprint.deleteMany({ where: { tenantId } });
        await tx.epic.deleteMany({ where: { tenantId } });
        await tx.projectMember.deleteMany({ where: { project: { tenantId } } });
        await tx.project.deleteMany({ where: { tenantId } });
        await tx.teamMember.deleteMany({ where: { team: { tenantId } } });
        await tx.team.deleteMany({ where: { tenantId } });
        await tx.tenantInvitation.deleteMany({ where: { tenantId } });
        await tx.userRole.deleteMany({ where: { user: { tenantId } } });
        await tx.rolePermission.deleteMany({ where: { role: { tenantId } } });

        // Clean custom tenant roles (keep system platform roles if any)
        await tx.role.deleteMany({ where: { tenantId, isSystem: false } });

        // 3. Re-insert Snapshot Records in Dependency Order
        // A. Custom Roles
        if (data.roles?.length) {
          for (const role of data.roles) {
            await tx.role.upsert({
              where: { id: role.id },
              update: {
                name: role.name,
                description: role.description,
              },
              create: {
                id: role.id,
                tenantId,
                name: role.name,
                code: role.code || `role_${role.id.substring(0, 8)}`,
                description: role.description,
                isSystem: role.isSystem || false,
              },
            });
          }
        }

        // B. Role Permissions
        if (data.rolePermissions?.length) {
          for (const rp of data.rolePermissions) {
            const roleExists = await tx.role.findUnique({ where: { id: rp.roleId } });
            const permExists = await tx.permission.findUnique({ where: { id: rp.permissionId } });
            if (roleExists && permExists) {
              await tx.rolePermission.upsert({
                where: { roleId_permissionId: { roleId: rp.roleId, permissionId: rp.permissionId } },
                update: {},
                create: {
                  roleId: rp.roleId,
                  permissionId: rp.permissionId,
                },
              });
            }
          }
        }

        // C. Users (upsert to retain credentials)
        if (data.users?.length) {
          for (const u of data.users) {
            await tx.user.upsert({
              where: { id: u.id },
              update: {
                name: u.name,
                jobTitle: u.jobTitle,
                department: u.department,
                status: u.status,
                passwordHash: u.passwordHash,
              },
              create: {
                id: u.id,
                tenantId,
                email: u.email,
                name: u.name,
                jobTitle: u.jobTitle,
                department: u.department,
                status: u.status,
                passwordHash: u.passwordHash,
                isActive: u.isActive !== undefined ? u.isActive : true,
              },
            });
          }
        }

        // D. User Roles
        if (data.userRoles?.length) {
          for (const ur of data.userRoles) {
            const userExists = await tx.user.findUnique({ where: { id: ur.userId } });
            const roleExists = await tx.role.findUnique({ where: { id: ur.roleId } });
            if (userExists && roleExists) {
              await tx.userRole.upsert({
                where: { userId_roleId: { userId: ur.userId, roleId: ur.roleId } },
                update: {},
                create: {
                  userId: ur.userId,
                  roleId: ur.roleId,
                },
              });
            }
          }
        }

        // E. Teams & Members
        if (data.teams?.length) {
          for (const t of data.teams) {
            await tx.team.upsert({
              where: { id: t.id },
              update: {
                name: t.name,
                description: t.description,
                leadId: t.leadId,
                capacityPoints: t.capacityPoints,
              },
              create: {
                id: t.id,
                tenantId,
                name: t.name,
                description: t.description,
                leadId: t.leadId,
                capacityPoints: t.capacityPoints || 50,
              },
            });
          }
        }

        if (data.teamMembers?.length) {
          for (const tm of data.teamMembers) {
            const teamExists = await tx.team.findUnique({ where: { id: tm.teamId } });
            const userExists = await tx.user.findUnique({ where: { id: tm.userId } });
            if (teamExists && userExists) {
              await tx.teamMember.upsert({
                where: { teamId_userId: { teamId: tm.teamId, userId: tm.userId } },
                update: {},
                create: { teamId: tm.teamId, userId: tm.userId },
              });
            }
          }
        }

        // F. Projects & Members
        if (data.projects?.length) {
          for (const p of data.projects) {
            await tx.project.upsert({
              where: { id: p.id },
              update: {
                name: p.name,
                description: p.description,
                status: p.status,
                teamId: p.teamId,
              },
              create: {
                id: p.id,
                tenantId,
                name: p.name,
                key: p.key,
                category: p.category || 'PRODUCT',
                description: p.description,
                status: p.status || 'ACTIVE',
                teamId: p.teamId,
                ownerId: p.ownerId || userId,
              },
            });
          }
        }

        if (data.projectMembers?.length) {
          for (const pm of data.projectMembers) {
            const projExists = await tx.project.findUnique({ where: { id: pm.projectId } });
            const userExists = await tx.user.findUnique({ where: { id: pm.userId } });
            if (projExists && userExists) {
              await tx.projectMember.upsert({
                where: { projectId_userId: { projectId: pm.projectId, userId: pm.userId } },
                update: {},
                create: { projectId: pm.projectId, userId: pm.userId },
              });
            }
          }
        }

        // G. Epics & Sprints
        if (data.epics?.length) {
          for (const ep of data.epics) {
            await tx.epic.upsert({
              where: { id: ep.id },
              update: { title: ep.title, color: ep.color, status: ep.status },
              create: {
                id: ep.id,
                tenantId,
                projectId: ep.projectId,
                key: ep.key,
                title: ep.title,
                color: ep.color || '#3B82F6',
                status: ep.status || 'IN_PROGRESS',
              },
            });
          }
        }

        if (data.sprints?.length) {
          for (const sp of data.sprints) {
            await tx.sprint.upsert({
              where: { id: sp.id },
              update: {
                name: sp.name,
                goal: sp.goal,
                status: sp.status,
                startDate: sp.startDate ? new Date(sp.startDate) : null,
                endDate: sp.endDate ? new Date(sp.endDate) : null,
              },
              create: {
                id: sp.id,
                tenantId,
                projectId: sp.projectId,
                name: sp.name,
                goal: sp.goal,
                status: sp.status || 'PLANNED',
                startDate: sp.startDate ? new Date(sp.startDate) : null,
                endDate: sp.endDate ? new Date(sp.endDate) : null,
              },
            });
          }
        }

        // H. Issues (Top-level items first, then child items to respect self-referential parentId)
        if (data.issues?.length) {
          const rootIssues = data.issues.filter((i: any) => !i.parentId);
          const childIssues = data.issues.filter((i: any) => Boolean(i.parentId));

          for (const iss of [...rootIssues, ...childIssues]) {
            await tx.issue.upsert({
              where: { id: iss.id },
              update: {
                title: iss.title,
                description: iss.description,
                status: iss.status,
                priority: iss.priority,
                storyPoints: iss.storyPoints,
                parentId: iss.parentId || null,
              },
              create: {
                id: iss.id,
                tenantId,
                projectId: iss.projectId,
                sprintId: iss.sprintId,
                epicId: iss.epicId,
                parentId: iss.parentId || null,
                key: iss.key,
                title: iss.title,
                description: iss.description,
                type: iss.type || 'TASK',
                status: iss.status || 'TODO',
                priority: iss.priority || 'MEDIUM',
                storyPoints: iss.storyPoints,
                assigneeId: iss.assigneeId,
                reporterId: iss.reporterId || userId,
                position: iss.position || 0.0,
                labels: iss.labels || [],
              },
            });
          }
        }

        // I. Subtasks & Comments
        if (data.issueSubtasks?.length) {
          for (const st of data.issueSubtasks) {
            await tx.issueSubtask.upsert({
              where: { id: st.id },
              update: { title: st.title, status: st.status, completed: st.completed },
              create: {
                id: st.id,
                issueId: st.issueId,
                title: st.title,
                status: st.status || 'TODO',
                completed: st.completed || false,
                activityType: st.activityType || 'Development',
                estimatedHours: st.estimatedHours,
                remainingHours: st.remainingHours,
                assigneeId: st.assigneeId,
                order: st.order || 0,
              },
            });
          }
        }

        if (data.comments?.length) {
          for (const c of data.comments) {
            await tx.comment.upsert({
              where: { id: c.id },
              update: { content: c.content },
              create: {
                id: c.id,
                issueId: c.issueId,
                authorId: c.authorId || userId,
                content: c.content,
              },
            });
          }
        }

        // 4. Reset tenant status to ACTIVE
        await tx.tenant.update({
          where: { id: tenantId },
          data: { status: 'ACTIVE' },
        });
      },
      { timeout: 30000 },
    );

    const durationMs = Date.now() - startTime;
    this.logger.log(`Tenant ${tenantId} restored successfully in ${durationMs}ms`);

    // Audit log
    await this.db.auditLog.create({
      data: {
        tenantId,
        action: 'tenant.restore.completed',
        resource: 'TenantBackup',
        correlationId: crypto.randomUUID(),
        newValues: { durationMs, entityCounts: snapshot.manifest?.entityCounts },
      },
    });

    return {
      success: true,
      durationMs,
      manifest: snapshot.manifest,
    };
  }

  async deleteBackup(tenantId: string, backupId: string) {
    const backup = await this.db.tenantBackup.findFirst({
      where: { id: backupId, tenantId },
    });
    if (!backup) throw new NotFoundException('Backup record not found');

    if (fs.existsSync(backup.storagePath)) {
      try {
        fs.unlinkSync(backup.storagePath);
      } catch (err: any) {
        this.logger.warn(`Failed to delete physical file ${backup.storagePath}: ${err.message}`);
      }
    }

    await this.db.tenantBackup.delete({ where: { id: backupId } });

    await this.db.auditLog.create({
      data: {
        tenantId,
        action: 'tenant.backup.deleted',
        resource: 'TenantBackup',
        resourceId: backupId,
        correlationId: crypto.randomUUID(),
      },
    });

    return { success: true };
  }
}


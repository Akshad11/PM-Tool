import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class IssueService {
  constructor(private readonly db: DatabaseService) { }

  async getEmployeeProjectIds(userId: string, tenantId: string): Promise<string[] | null> {
    const userRoles = await this.db.userRole.findMany({
      where: { userId },
      include: { role: true },
    });
    for (const ur of userRoles) {
      const code = (ur.role.code || '').toLowerCase();
      const name = (ur.role.name || '').toLowerCase();
      if (
        code.includes('admin') ||
        name.includes('admin') ||
        code.includes('owner') ||
        name.includes('owner') ||
        code.includes('manager') ||
        name.includes('manager') ||
        name.includes('lead')
      ) {
        return null; // Admin and Project Manager have full access to all projects and work items
      }
    }
    const tenant = await this.db.tenant.findUnique({
      where: { id: tenantId },
      select: { ownerEmail: true },
    });
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    if (tenant && user && tenant.ownerEmail === user.email) {
      return null;
    }

    const memberships = await this.db.projectMember.findMany({
      where: { userId },
      select: { projectId: true },
    });
    return memberships.map((m: any) => m.projectId);
  }

  async findAll(tenantId: string, query: any, user?: any) {
    const where: any = { tenantId };

    if (user?.id) {
      const allowedProjectIds = await this.getEmployeeProjectIds(user.id, tenantId);
      if (allowedProjectIds !== null) {
        if (query.projectId) {
          if (!allowedProjectIds.includes(query.projectId)) {
            return [];
          }
        } else {
          where.projectId = { in: allowedProjectIds };
        }

        // For regular employees, strictly only return work items assigned to them (or having subtasks assigned to them)
        where.AND = [
          ...(where.AND || []),
          {
            OR: [
              { assigneeId: user.id },
              { subtasks: { some: { assigneeId: user.id } } },
            ],
          },
        ];
      }
    }

    if (query.projectId) where.projectId = query.projectId;
    if (query.parentId !== undefined) {
      if (query.parentId === 'null' || query.parentId === 'root' || query.parentId === '') {
        where.parentId = null;
      } else {
        where.parentId = query.parentId;
      }
    }
    if (query.sprintId !== undefined) {
      if (
        query.sprintId === 'null' ||
        query.sprintId === 'none' ||
        query.sprintId === ''
      ) {
        where.sprintId = null;
      } else {
        where.sprintId = query.sprintId;
      }
    }
    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;
    if (query.assigneeId) where.assigneeId = query.assigneeId;
    if (query.issueType || query.type)
      where.type = query.issueType || query.type;
    if (query.search) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { title: { contains: query.search, mode: 'insensitive' } },
            { description: { contains: query.search, mode: 'insensitive' } },
            { key: { contains: query.search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const orderBy: any = [];
    if (query.sort === 'priority') {
      orderBy.push({ priority: 'asc' });
    } else if (query.sort === 'createdAt') {
      orderBy.push({ createdAt: 'desc' });
    } else {
      orderBy.push({ position: 'asc' });
    }

    const issues = await this.db.issue.findMany({
      where,
      orderBy,
      include: {
        parent: {
          select: { id: true, key: true, title: true, type: true, status: true },
        },
        children: {
          select: {
            id: true,
            key: true,
            title: true,
            type: true,
            status: true,
            storyPoints: true,
            assigneeId: true,
            priority: true,
            remainingHours: true,
            originalEstimateHours: true,
            completedHours: true,
          },
        },
        subtasks: true,
        comments: true,
        activities: { orderBy: { timestamp: 'desc' } },
      },
    });

    return issues.map((iss) => ({
      id: iss.id,
      key: iss.key,
      title: iss.title,
      description: iss.description || '',
      type: iss.type,
      status: iss.status,
      priority: iss.priority,
      projectId: iss.projectId,
      sprintId: iss.sprintId,
      epicId: iss.epicId,
      parentId: iss.parentId || null,
      parent: iss.parent || null,
      children: (iss.children || []).map((ch: any) => ({
        ...ch,
        remainingHours: ch.remainingHours ? Number(ch.remainingHours) : undefined,
        originalEstimateHours: ch.originalEstimateHours ? Number(ch.originalEstimateHours) : undefined,
        completedHours: ch.completedHours ? Number(ch.completedHours) : undefined,
      })),
      assigneeId: iss.assigneeId,
      reporterId: iss.reporterId || 'usr-1',
      storyPoints: iss.storyPoints || 0,
      originalEstimateHours: iss.originalEstimateHours ? Number(iss.originalEstimateHours) : undefined,
      remainingHours: iss.remainingHours ? Number(iss.remainingHours) : undefined,
      completedHours: iss.completedHours ? Number(iss.completedHours) : undefined,
      labels: iss.labels,
      dueDate: iss.dueDate
        ? iss.dueDate.toISOString().split('T')[0]
        : undefined,
      createdAt: iss.createdAt.toISOString(),
      updatedAt: iss.updatedAt.toISOString(),
      position: iss.position,
      subtasks: iss.subtasks.map((st: any) => ({
        id: st.id,
        title: st.title,
        completed: st.completed || st.status === 'DONE',
        status: st.status || (st.completed ? 'DONE' : 'TODO'),
        activityType: st.activityType || 'Development',
        estimatedHours: st.estimatedHours ? Number(st.estimatedHours) : undefined,
        remainingHours: st.remainingHours ? Number(st.remainingHours) : undefined,
        assigneeId: st.assigneeId,
        order: st.order || 0,
      })),
      comments: iss.comments.map((c) => ({
        id: c.id,
        authorId: c.authorId,
        content: c.content,
        createdAt: c.createdAt.toLocaleString(),
      })),
      activities: iss.activities.map((a) => ({
        id: a.id,
        userId: a.userId,
        action: a.action,
        timestamp: a.timestamp.toLocaleString(),
      })),
    }));
  }

  async findOne(tenantId: string, issueId: string, user?: any) {
    const iss = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
      include: {
        parent: {
          select: { id: true, key: true, title: true, type: true, status: true },
        },
        children: {
          select: {
            id: true,
            key: true,
            title: true,
            type: true,
            status: true,
            storyPoints: true,
            assigneeId: true,
            priority: true,
            remainingHours: true,
            originalEstimateHours: true,
            completedHours: true,
          },
        },
        subtasks: true,
        comments: { orderBy: { createdAt: 'asc' } },
        activities: { orderBy: { timestamp: 'desc' } },
      },
    });
    if (!iss) throw new NotFoundException('Issue not found');

    if (user?.id) {
      const allowedProjectIds = await this.getEmployeeProjectIds(user.id, tenantId);
      if (allowedProjectIds !== null && iss.projectId) {
        if (!allowedProjectIds.includes(iss.projectId)) {
          throw new ForbiddenException('You do not have permission to view work items in this project.');
        }
      }
    }

    return {
      id: iss.id,
      key: iss.key,
      title: iss.title,
      description: iss.description || '',
      type: iss.type,
      status: iss.status,
      priority: iss.priority,
      projectId: iss.projectId,
      sprintId: iss.sprintId,
      epicId: iss.epicId,
      parentId: iss.parentId || null,
      parent: iss.parent || null,
      children: (iss.children || []).map((ch: any) => ({
        ...ch,
        remainingHours: ch.remainingHours ? Number(ch.remainingHours) : undefined,
        originalEstimateHours: ch.originalEstimateHours ? Number(ch.originalEstimateHours) : undefined,
        completedHours: ch.completedHours ? Number(ch.completedHours) : undefined,
      })),
      assigneeId: iss.assigneeId,
      reporterId: iss.reporterId || 'usr-1',
      storyPoints: iss.storyPoints || 0,
      originalEstimateHours: iss.originalEstimateHours ? Number(iss.originalEstimateHours) : undefined,
      remainingHours: iss.remainingHours ? Number(iss.remainingHours) : undefined,
      completedHours: iss.completedHours ? Number(iss.completedHours) : undefined,
      labels: iss.labels,
      dueDate: iss.dueDate
        ? iss.dueDate.toISOString().split('T')[0]
        : undefined,
      createdAt: iss.createdAt.toISOString(),
      updatedAt: iss.updatedAt.toISOString(),
      position: iss.position,
      subtasks: iss.subtasks.map((st: any) => ({
        id: st.id,
        title: st.title,
        completed: st.completed || st.status === 'DONE',
        status: st.status || (st.completed ? 'DONE' : 'TODO'),
        activityType: st.activityType || 'Development',
        estimatedHours: st.estimatedHours ? Number(st.estimatedHours) : undefined,
        remainingHours: st.remainingHours ? Number(st.remainingHours) : undefined,
        assigneeId: st.assigneeId,
        order: st.order || 0,
      })),
      comments: iss.comments.map((c) => ({
        id: c.id,
        authorId: c.authorId,
        content: c.content,
        createdAt: c.createdAt.toLocaleString(),
      })),
      activities: iss.activities.map((a) => ({
        id: a.id,
        userId: a.userId,
        action: a.action,
        timestamp: a.timestamp.toLocaleString(),
      })),
    };
  }

  async create(tenantId: string, userId: string, data: any) {
    const allowedProjectIds = await this.getEmployeeProjectIds(userId, tenantId);
    if (allowedProjectIds !== null && (!data.projectId || !allowedProjectIds.includes(data.projectId))) {
      throw new ForbiddenException('You do not have permission to create work items in this project.');
    }

    const project = await this.db.project.findFirst({
      where: { id: data.projectId, tenantId },
    });
    if (!project) throw new NotFoundException('Project not found');

    const existingIssues = await this.db.issue.findMany({
      where: { tenantId, projectId: project.id },
      select: { key: true },
    });
    let maxNum = 100;
    for (const iss of existingIssues) {
      const match = iss.key.match(/-(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
    const nextNum = maxNum + 1;
    const key = `${project.key}-${nextNum}`;

    const maxPositionIssue = await this.db.issue.findFirst({
      where: { tenantId, projectId: project.id },
      orderBy: { position: 'desc' },
    });
    const position = (maxPositionIssue?.position || 0.0) + 1000.0;

    const issue = await this.db.issue.create({
      data: {
        tenantId,
        projectId: project.id,
        sprintId:
          data.sprintId &&
            typeof data.sprintId === 'string' &&
            data.sprintId.trim() !== ''
            ? data.sprintId.trim()
            : null,
        epicId:
          data.epicId &&
            typeof data.epicId === 'string' &&
            data.epicId.trim() !== ''
            ? data.epicId.trim()
            : null,
        parentId:
          data.parentId &&
            typeof data.parentId === 'string' &&
            data.parentId.trim() !== ''
            ? data.parentId.trim()
            : null,
        key,
        title: data.title,
        description: data.description,
        type: data.type || 'TASK',
        status: data.status || 'TODO',
        priority: data.priority || 'MEDIUM',
        storyPoints: data.storyPoints !== undefined ? Number(data.storyPoints) : 3,
        originalEstimateHours: data.originalEstimateHours ? Number(data.originalEstimateHours) : null,
        remainingHours: data.remainingHours ? Number(data.remainingHours) : null,
        completedHours: data.completedHours ? Number(data.completedHours) : null,
        assigneeId:
          data.assigneeId &&
            typeof data.assigneeId === 'string' &&
            data.assigneeId.trim() !== ''
            ? data.assigneeId.trim()
            : userId || null,
        reporterId: userId,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        labels: data.labels || [],
        position,
      },
    });

    await this.db.issueActivity.create({
      data: {
        tenantId,
        issueId: issue.id,
        userId,
        action: 'created issue',
      },
    });

    // If a child story/bug/task is added to a parent feature/story that was COMPLETED, re-open the parent
    if (issue.parentId) {
      const parent = await this.db.issue.findFirst({
        where: { id: issue.parentId, tenantId },
      });
      if (parent && ['COMPLETED', 'DONE', 'RESOLVED'].includes(parent.status)) {
        await this.db.issue.update({
          where: { id: parent.id },
          data: { status: 'IN_PROGRESS' },
        });
      }
    }

    return this.findOne(tenantId, issue.id);
  }

  async update(tenantId: string, userId: string, issueId: string, data: any) {
    const issue = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
    });
    if (!issue) throw new NotFoundException('Issue not found');

    const allowedProjectIds = await this.getEmployeeProjectIds(userId, tenantId);
    if (allowedProjectIds !== null && issue.projectId && !allowedProjectIds.includes(issue.projectId)) {
      throw new ForbiddenException('You do not have permission to modify work items in this project.');
    }

    const updated = await this.db.issue.update({
      where: { id: issueId },
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        status: data.status,
        priority: data.priority,
        sprintId:
          data.sprintId !== undefined
            ? data.sprintId &&
              typeof data.sprintId === 'string' &&
              data.sprintId.trim() !== ''
              ? data.sprintId.trim()
              : null
            : undefined,
        epicId:
          data.epicId !== undefined
            ? data.epicId &&
              typeof data.epicId === 'string' &&
              data.epicId.trim() !== ''
              ? data.epicId.trim()
              : null
            : undefined,
        assigneeId:
          data.assigneeId !== undefined
            ? data.assigneeId &&
              typeof data.assigneeId === 'string' &&
              data.assigneeId.trim() !== ''
              ? data.assigneeId.trim()
              : null
            : undefined,
        parentId:
          data.parentId !== undefined
            ? data.parentId &&
              typeof data.parentId === 'string' &&
              data.parentId.trim() !== ''
              ? data.parentId.trim()
              : null
            : undefined,
        storyPoints:
          data.storyPoints !== undefined ? Number(data.storyPoints) : undefined,
        originalEstimateHours:
          data.originalEstimateHours !== undefined
            ? data.originalEstimateHours
              ? Number(data.originalEstimateHours)
              : null
            : undefined,
        remainingHours:
          data.remainingHours !== undefined
            ? data.remainingHours
              ? Number(data.remainingHours)
              : null
            : undefined,
        completedHours:
          data.completedHours !== undefined
            ? data.completedHours
              ? Number(data.completedHours)
              : null
            : undefined,
        position: data.position !== undefined ? data.position : undefined,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        labels: data.labels,
      },
    });

    if (data.status && data.status !== issue.status) {
      await this.db.issueActivity.create({
        data: {
          tenantId,
          issueId,
          userId,
          action: `changed status to ${data.status.replace('_', ' ')}`,
        },
      });

      // ─── Azure DevOps Auto-Rollup Hierarchy Logic ───
      // 1. If child (TASK / BUG) is marked DONE, check parent STORY
      if (
        ['DONE', 'COMPLETED', 'RESOLVED'].includes(data.status) &&
        (issue.parentId || data.parentId)
      ) {
        const parentId = data.parentId || issue.parentId;
        await this.checkAndCompleteParentStory(tenantId, userId, parentId);
      }

      // 2. If STORY is marked DONE, check parent FEATURE
      if (
        ['DONE', 'COMPLETED', 'RESOLVED'].includes(data.status) &&
        issue.type === 'STORY' &&
        (issue.parentId || data.parentId)
      ) {
        const parentId = data.parentId || issue.parentId;
        await this.checkAndCompleteParentFeature(tenantId, userId, parentId);
      }

      // 3. If child is reopened (not DONE), reopen parent if it was auto-completed
      if (
        !['DONE', 'COMPLETED', 'RESOLVED'].includes(data.status) &&
        (issue.parentId || data.parentId)
      ) {
        const parentId = data.parentId || issue.parentId;
        const parent = await this.db.issue.findFirst({
          where: { id: parentId, tenantId },
        });
        if (parent && ['COMPLETED', 'DONE', 'RESOLVED'].includes(parent.status)) {
          await this.db.issue.update({
            where: { id: parent.id },
            data: { status: 'IN_PROGRESS' },
          });
        }
      }
    }

    return this.findOne(tenantId, issueId);
  }

  private async checkAndCompleteParentStory(
    tenantId: string,
    userId: string,
    storyId: string,
  ) {
    const story = await this.db.issue.findFirst({
      where: { id: storyId, tenantId },
      include: { children: true },
    });
    if (!story || !['STORY', 'BUG'].includes(story.type)) return;

    // Check if all children (tasks/bugs) are completed
    if (story.children.length > 0) {
      const allChildrenDone = story.children.every((c) =>
        ['DONE', 'COMPLETED', 'RESOLVED'].includes(c.status),
      );
      if (allChildrenDone && story.status !== 'DONE' && story.status !== 'COMPLETED') {
        await this.db.issue.update({
          where: { id: story.id },
          data: { status: 'DONE' },
        });
        await this.db.issueActivity.create({
          data: {
            tenantId,
            issueId: story.id,
            userId,
            action: `auto-completed story as all ${story.children.length} child tasks/bugs are done`,
          },
        });

        // Trigger rollup up to feature if story has parent
        if (story.parentId) {
          await this.checkAndCompleteParentFeature(tenantId, userId, story.parentId);
        }
      }
    }
  }

  private async checkAndCompleteParentFeature(
    tenantId: string,
    userId: string,
    featureId: string,
  ) {
    const feature = await this.db.issue.findFirst({
      where: { id: featureId, tenantId },
      include: { children: true },
    });
    if (!feature || feature.type !== 'FEATURE' || ['DONE', 'COMPLETED'].includes(feature.status)) {
      return;
    }

    const childStories = feature.children.filter((c) => ['STORY', 'BUG'].includes(c.type));
    if (childStories.length > 0) {
      const allStoriesDone = childStories.every((c) =>
        ['DONE', 'COMPLETED', 'RESOLVED'].includes(c.status),
      );
      if (allStoriesDone) {
        await this.db.issue.update({
          where: { id: feature.id },
          data: { status: 'COMPLETED' },
        });
        await this.db.issueActivity.create({
          data: {
            tenantId,
            issueId: feature.id,
            userId,
            action: `auto-completed feature ${feature.key} as 100% of child stories (${childStories.length}) are done`,
          },
        });
      }
    }
  }

  async bulkEstimate(
    tenantId: string,
    userId: string,
    estimates: Array<{ issueId: string; storyPoints: number }>,
  ) {
    const results = [];
    for (const est of estimates) {
      const issue = await this.db.issue.findFirst({
        where: { id: est.issueId, tenantId },
      });
      if (issue) {
        const pts = Number(est.storyPoints);
        const updated = await this.db.issue.update({
          where: { id: est.issueId },
          data: { storyPoints: pts },
        });
        await this.db.issueActivity.create({
          data: {
            tenantId,
            issueId: est.issueId,
            userId,
            action: `estimated ${pts} story points`,
          },
        });
        results.push(updated);
      }
    }
    return results;
  }

  async updatePosition(
    tenantId: string,
    issueId: string,
    data: { sprintId?: string | null; position: number },
  ) {
    const issue = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
    });
    if (!issue) throw new NotFoundException('Issue not found');

    const updateData: any = { position: data.position };
    if (data.sprintId !== undefined) {
      updateData.sprintId = data.sprintId;
    }

    await this.db.issue.update({
      where: { id: issueId },
      data: updateData,
    });

    return this.findOne(tenantId, issueId);
  }

  async delete(tenantId: string, issueId: string) {
    const issue = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
    });
    if (!issue) throw new NotFoundException('Issue not found');

    return this.db.issue.delete({ where: { id: issueId } });
  }

  // Subtasks (Azure DevOps Decomposition)
  async addSubtask(tenantId: string, issueId: string, data: any) {
    const issue = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
    });
    if (!issue) throw new NotFoundException('Issue not found');

    const title = typeof data === 'string' ? data : data.title || 'New Sub-task';
    const status = (typeof data === 'object' && data.status) || 'TODO';
    const activityType = (typeof data === 'object' && data.activityType) || 'Development';
    const estimatedHours =
      typeof data === 'object' && data.estimatedHours
        ? Number(data.estimatedHours)
        : null;
    const remainingHours =
      typeof data === 'object' && data.remainingHours !== undefined
        ? Number(data.remainingHours)
        : estimatedHours;
    const assigneeId =
      typeof data === 'object' && data.assigneeId ? data.assigneeId : null;
    const order = typeof data === 'object' && data.order ? Number(data.order) : 0;
    const completed = status === 'DONE';

    return this.db.issueSubtask.create({
      data: {
        issueId,
        title,
        status,
        completed,
        activityType,
        estimatedHours,
        remainingHours,
        assigneeId,
        order,
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, initials: true, avatar: true },
        },
      },
    });
  }

  async updateSubtask(
    tenantId: string,
    issueId: string,
    subtaskId: string,
    data: any,
  ) {
    const subtask = await this.db.issueSubtask.findUnique({
      where: { id: subtaskId },
      include: { issue: true },
    });
    if (!subtask || subtask.issue.tenantId !== tenantId) {
      throw new NotFoundException('Subtask not found in tenant issue');
    }

    const updateData: any = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.status !== undefined) {
      updateData.status = data.status;
      updateData.completed = data.status === 'DONE';
    } else if (data.completed !== undefined) {
      updateData.completed = Boolean(data.completed);
      updateData.status = data.completed ? 'DONE' : 'TODO';
    }
    if (data.activityType !== undefined) updateData.activityType = data.activityType;
    if (data.estimatedHours !== undefined) {
      updateData.estimatedHours = data.estimatedHours
        ? Number(data.estimatedHours)
        : null;
    }
    if (data.remainingHours !== undefined) {
      updateData.remainingHours =
        data.remainingHours !== null ? Number(data.remainingHours) : null;
    }
    if (data.assigneeId !== undefined) {
      updateData.assigneeId = data.assigneeId || null;
    }
    if (data.order !== undefined) updateData.order = Number(data.order);

    return this.db.issueSubtask.update({
      where: { id: subtaskId },
      data: updateData,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, initials: true, avatar: true },
        },
      },
    });
  }

  async toggleSubtask(tenantId: string, issueId: string, subtaskId: string) {
    const subtask = await this.db.issueSubtask.findUnique({
      where: { id: subtaskId },
      include: { issue: true },
    });
    if (!subtask || subtask.issue.tenantId !== tenantId) {
      throw new NotFoundException('Subtask not found in tenant issue');
    }

    const newCompleted = !subtask.completed;
    return this.db.issueSubtask.update({
      where: { id: subtaskId },
      data: {
        completed: newCompleted,
        status: newCompleted ? 'DONE' : 'TODO',
      },
    });
  }

  async deleteSubtask(tenantId: string, issueId: string, subtaskId: string) {
    const subtask = await this.db.issueSubtask.findUnique({
      where: { id: subtaskId },
      include: { issue: true },
    });
    if (!subtask || subtask.issue.tenantId !== tenantId) {
      throw new NotFoundException('Subtask not found in tenant issue');
    }

    return this.db.issueSubtask.delete({
      where: { id: subtaskId },
    });
  }
}

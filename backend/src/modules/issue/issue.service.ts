import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class IssueService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(tenantId: string, query: any) {
    const where: any = { tenantId };

    if (query.projectId) where.projectId = query.projectId;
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
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { key: { contains: query.search, mode: 'insensitive' } },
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
      assigneeId: iss.assigneeId,
      reporterId: iss.reporterId || 'usr-1',
      storyPoints: iss.storyPoints || 0,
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

  async findOne(tenantId: string, issueId: string) {
    const iss = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
      include: {
        subtasks: true,
        comments: { orderBy: { createdAt: 'asc' } },
        activities: { orderBy: { timestamp: 'desc' } },
      },
    });
    if (!iss) throw new NotFoundException('Issue not found');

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
      assigneeId: iss.assigneeId,
      reporterId: iss.reporterId || 'usr-1',
      storyPoints: iss.storyPoints || 0,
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
    const project = await this.db.project.findFirst({
      where: { id: data.projectId, tenantId },
    });
    if (!project) throw new NotFoundException('Project not found');

    const projectIssues = await this.db.issue.count({
      where: { tenantId, projectId: project.id },
    });
    const nextNum = 100 + projectIssues + 1;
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
        key,
        title: data.title,
        description: data.description,
        type: data.type || 'TASK',
        status: data.status || 'TODO',
        priority: data.priority || 'MEDIUM',
        storyPoints: data.storyPoints || 3,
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

    return this.findOne(tenantId, issue.id);
  }

  async update(tenantId: string, userId: string, issueId: string, data: any) {
    const issue = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
    });
    if (!issue) throw new NotFoundException('Issue not found');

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
        storyPoints:
          data.storyPoints !== undefined ? data.storyPoints : undefined,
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
    }

    return this.findOne(tenantId, issueId);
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

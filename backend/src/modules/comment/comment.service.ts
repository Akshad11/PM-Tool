import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class CommentService {
  constructor(private readonly db: DatabaseService) {}

  async findByIssue(tenantId: string, issueId: string) {
    const comments = await this.db.comment.findMany({
      where: { tenantId, issueId },
      orderBy: { createdAt: 'asc' },
      include: { author: true },
    });

    return comments.map((c) => ({
      id: c.id,
      authorId: c.authorId,
      content: c.content,
      createdAt: c.createdAt.toLocaleString(),
    }));
  }

  async create(
    tenantId: string,
    authorId: string,
    issueId: string,
    content: string,
  ) {
    const issue = await this.db.issue.findFirst({
      where: { id: issueId, tenantId },
    });
    if (!issue) throw new NotFoundException('Issue not found');

    const comment = await this.db.comment.create({
      data: {
        tenantId,
        issueId,
        authorId,
        content,
      },
    });

    await this.db.issueActivity.create({
      data: {
        tenantId,
        issueId,
        userId: authorId,
        action: 'added a comment',
      },
    });

    return {
      id: comment.id,
      authorId: comment.authorId,
      content: comment.content,
      createdAt: comment.createdAt.toLocaleString(),
    };
  }

  async update(tenantId: string, commentId: string, content: string) {
    const comment = await this.db.comment.findFirst({
      where: { id: commentId, tenantId },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    return this.db.comment.update({
      where: { id: commentId },
      data: { content },
    });
  }

  async delete(tenantId: string, commentId: string) {
    const comment = await this.db.comment.findFirst({
      where: { id: commentId, tenantId },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    return this.db.comment.delete({ where: { id: commentId } });
  }
}

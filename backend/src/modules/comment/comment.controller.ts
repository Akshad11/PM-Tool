import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get('issues/:issueId/comments')
  async findByIssue(
    @CurrentUser() user: any,
    @Param('issueId') issueId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.commentService.findByIssue(tenantId, issueId);
  }

  @Post('issues/:issueId/comments')
  async create(
    @CurrentUser() user: any,
    @Param('issueId') issueId: string,
    @Body('content') content: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.commentService.create(tenantId, user.id, issueId, content);
  }

  @Patch('comments/:id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('content') content: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.commentService.update(tenantId, id, content);
  }

  @Delete('comments/:id')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.commentService.delete(tenantId, id);
  }
}

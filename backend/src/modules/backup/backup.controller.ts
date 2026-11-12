import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BackupService } from './backup.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import * as fs from 'fs';

@Controller('tenant/backups')
@UseGuards(JwtAuthGuard)
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  private async checkAdminPermission(user: any) {
    if (!user || !user.id) {
      throw new ForbiddenException('Unauthorized');
    }
    const isAdmin = await this.backupService.checkUserIsAdmin(user.id, user.tenantId);
    if (!isAdmin) {
      throw new ForbiddenException(
        'Access denied: Only Workspace Administrators can manage tenant backups and restores.',
      );
    }
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    await this.checkAdminPermission(user);
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.backupService.findAll(tenantId);
  }

  @Post()
  async createBackup(
    @CurrentUser() user: any,
    @Body('backupType') backupType?: 'MANUAL' | 'SCHEDULED_DAILY' | 'SCHEDULED_WEEKLY',
  ) {
    await this.checkAdminPermission(user);
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.backupService.createBackup(tenantId, user.id, backupType || 'MANUAL');
  }

  @Get(':id/download')
  async downloadBackup(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Res() res: any,
  ) {
    await this.checkAdminPermission(user);
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    const fileInfo = await this.backupService.getBackupFile(tenantId, id);

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileInfo.filename}"`,
    );

    const fileStream = fs.createReadStream(fileInfo.storagePath);
    fileStream.pipe(res);
  }

  @Post(':id/restore')
  async restoreBackup(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('confirmationPhrase') confirmationPhrase: string,
  ) {
    await this.checkAdminPermission(user);
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.backupService.restoreBackup(
      tenantId,
      user.id,
      id,
      confirmationPhrase,
    );
  }

  @Post('upload-restore')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAndRestore(
    @CurrentUser() user: any,
    @UploadedFile() file: any,
    @Body('confirmationPhrase') confirmationPhrase: string,
  ) {
    await this.checkAdminPermission(user);
    if (!file || !file.buffer) {
      throw new BadRequestException('A valid .pmbk backup file is required');
    }
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.backupService.uploadAndRestore(
      tenantId,
      user.id,
      file.buffer,
      confirmationPhrase,
    );
  }

  @Delete(':id')
  async deleteBackup(@CurrentUser() user: any, @Param('id') id: string) {
    await this.checkAdminPermission(user);
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.backupService.deleteBackup(tenantId, id);
  }
}



import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getUserDashboard(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.dashboardService.getUserDashboard(tenantId, user.id);
  }

  @Get('reports/analytics')
  async getTenantAdminAnalytics(
    @CurrentUser() user: any,
    @Query('projectId') projectId?: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.dashboardService.getTenantAdminAnalytics(tenantId, projectId);
  }

  @Get('projects/:projectId/reports/velocity')
  async getVelocity(
    @CurrentUser() user: any,
    @Param('projectId') projectId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.dashboardService.getVelocityReport(tenantId, projectId, user.id);
  }

  @Get('projects/:projectId/reports/burndown')
  async getBurndown(
    @CurrentUser() user: any,
    @Param('projectId') projectId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.dashboardService.getBurndownReport(tenantId, projectId, user.id);
  }

  @Get('projects/:projectId/reports/progress')
  async getProgress(
    @CurrentUser() user: any,
    @Param('projectId') projectId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.dashboardService.getProgressReport(tenantId, projectId, user.id);
  }

  @Get('projects/:projectId/reports/workload')
  async getWorkload(
    @CurrentUser() user: any,
    @Param('projectId') projectId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.dashboardService.getWorkloadReport(tenantId, projectId, user.id);
  }
}

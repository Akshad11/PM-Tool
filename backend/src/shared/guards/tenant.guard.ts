import {
  Injectable,
  CanActivate,
  ExecutionContext,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Default to user's assigned tenant if not explicit
    if (!request.tenantId && user?.tenantId) {
      request.tenantId = user.tenantId;
    }

    const tenantId = request.tenantId;

    if (!tenantId) {
      throw new BadRequestException(
        'Tenant context is required but was not resolved.',
      );
    }

    // Strict tenant boundary: Tenant Admins and Employees can only access their assigned tenant
    if (user && user.tenantId && user.tenantId !== tenantId) {
      throw new ForbiddenException(
        'Access denied. You do not have access to this tenant workspace.',
      );
    }

    return true;
  }
}

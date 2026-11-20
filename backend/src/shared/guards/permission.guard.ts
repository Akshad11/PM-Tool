import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DatabaseService } from '../../database/database.service';
import { CacheService } from '../../infrastructure/cache/cache.service';
import { CacheKeys } from '../../infrastructure/cache/keys/cache-keys';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private db: DatabaseService,
    private cache: CacheService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      'permissions',
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) return false;

    // 1. Get user roles (cached or DB)
    const rolesCacheKey = CacheKeys.userRoles(user.id);
    let userRoles = await this.cache.get<string[]>(rolesCacheKey);
    if (!userRoles) {
      const rolesData = await this.db.userRole.findMany({
        where: { userId: user.id },
        include: { role: true },
      });
      userRoles = rolesData.map((ur: any) => ur.role.code);
      await this.cache.set(rolesCacheKey, userRoles, 300);
    }

    // Super Administrators and Workspace Administrators have full administrative authority
    if (userRoles && Array.isArray(userRoles)) {
      if (
        userRoles.includes('super_admin') ||
        userRoles.some((r: string) => r.startsWith('admin_'))
      ) {
        return true;
      }
    }

    // 2. Fetch permissions mapping
    const userPermissions: string[] = [];
    if (userRoles && Array.isArray(userRoles)) {
      for (const roleCode of userRoles) {
        const role = await this.db.role.findFirst({
          where: { code: roleCode },
        });
        if (!role) continue;

        const rolePermsKey = CacheKeys.rolePermissions(role.id);
        let rolePerms = await this.cache.get<string[]>(rolePermsKey);

        if (!rolePerms) {
          const rpData = await this.db.rolePermission.findMany({
            where: { roleId: role.id },
            include: { permission: true },
          });
          rolePerms = rpData.map((rp: any) => rp.permission.code);
          await this.cache.set(rolePermsKey, rolePerms, 300);
        }
        if (rolePerms) {
          userPermissions.push(...rolePerms);
        }
      }
    }

    // 3. Match
    return requiredPermissions.every((perm) => userPermissions.includes(perm));
  }
}

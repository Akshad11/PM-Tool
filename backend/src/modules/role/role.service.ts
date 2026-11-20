import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class RoleService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(tenantId?: string) {
    return this.db.role.findMany({
      where: {
        deletedAt: null,
        ...(tenantId ? { OR: [{ tenantId }, { isSystem: true, tenantId: null }] } : {}),
      },
      include: {
        rolePermissions: {
          include: { permission: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const role = await this.db.role.findFirst({
      where: { id, deletedAt: null },
      include: {
        rolePermissions: {
          include: { permission: true },
        },
      },
    });
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found.`);
    }
    return role;
  }

  async create(data: {
    name: string;
    code: string;
    description?: string;
    tenantId: string;
    permissions?: string[];
  }) {
    const role = await this.db.role.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        tenantId: data.tenantId,
      },
    });

    if (data.permissions && data.permissions.length > 0) {
      const perms = await this.db.permission.findMany({
        where: { code: { in: data.permissions } },
      });

      const rolePerms = perms.map((p: any) => ({
        roleId: role.id,
        permissionId: p.id,
      }));

      await this.db.rolePermission.createMany({
        data: rolePerms,
      });
    }

    return this.findOne(role.id);
  }

  async update(
    id: string,
    data: { name?: string; description?: string; permissions?: string[] },
  ) {
    await this.findOne(id);

    await this.db.role.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
      },
    });

    if (data.permissions) {
      await this.db.rolePermission.deleteMany({
        where: { roleId: id },
      });

      const perms = await this.db.permission.findMany({
        where: { code: { in: data.permissions } },
      });

      const rolePerms = perms.map((p: any) => ({
        roleId: id,
        permissionId: p.id,
      }));

      await this.db.rolePermission.createMany({
        data: rolePerms,
      });
    }

    return this.findOne(id);
  }

  async clone(
    roleId: string,
    target: { name: string; code: string; tenantId: string },
  ) {
    const sourceRole = await this.findOne(roleId);

    const newRole = await this.db.role.create({
      data: {
        name: target.name,
        code: target.code,
        description: `Cloned from ${sourceRole.name}`,
        tenantId: target.tenantId,
      },
    });

    const sourcePermIds = sourceRole.rolePermissions.map(
      (rp: any) => rp.permissionId,
    );
    if (sourcePermIds.length > 0) {
      const newRolePerms = sourcePermIds.map((pId: any) => ({
        roleId: newRole.id,
        permissionId: pId,
      }));

      await this.db.rolePermission.createMany({
        data: newRolePerms,
      });
    }

    return this.findOne(newRole.id);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.db.role.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

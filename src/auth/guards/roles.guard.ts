import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../../auth/enums/roles.enum';
import { UserDocument } from 'src/users/schemas/users.schema';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const { user }: { user: UserDocument } = context.switchToHttp().getRequest();

    if (user && user.roles && requiredRoles.some((role) => user.roles?.includes(role))) {
      return true;
    }

    throw new ForbiddenException('You do not have the right permissions to access this resource.');
  }
}
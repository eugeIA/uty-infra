import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { UserDocument } from 'src/users/schemas/users.schema';
import { Role } from '../enums/roles.enum';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: UserDocument = request.user;

    if (user && user.roles?.includes(Role.Admin)) {
      return true;
    }

    throw new ForbiddenException('Accès refusé. Seuls les administrateurs sont autorisés.');
  }
}

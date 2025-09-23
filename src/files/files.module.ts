import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule], // Requis pour le JwtAuthGuard
  controllers: [FilesController],
  // S3Service est disponible globalement grâce à AwsModule
})
export class FilesModule {}
import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
// import { AssetsModule } from 'src/assets/assets.module';
import { S3Service } from './s3.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [S3Service],
  exports: [S3Service],
})
export class AwsModule {}
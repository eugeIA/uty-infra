/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(join(__dirname, '..', 'assets'), {
    prefix: '/static/', // tous les fichiers seront accessibles via /static/...
  });

  const config = new DocumentBuilder()
    .setTitle('uty api')
    .setDescription("uty APIS documentation")
    .setVersion('1.0')
    .addTag('uties')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  app.enableCors({
    origin: ['http://localhost:3000'], // ou '*' pour autoriser tous les domaines (déconseillé en production)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 5200, "0.0.0.0");
}
bootstrap();

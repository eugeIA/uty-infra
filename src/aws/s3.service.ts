import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { RekognitionClient, DetectModerationLabelsCommand } from '@aws-sdk/client-rekognition';
import { v4 as uuid } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import * as sharp from 'sharp';

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client;
  private readonly rekognitionClient: RekognitionClient;
  private readonly bucketName: string;
  private readonly region: string;

  constructor(private readonly configService: ConfigService) {
    this.region = this.configService.getOrThrow<string>('AWS_S3_REGION');
    this.bucketName = this.configService.getOrThrow<string>('AWS_S3_BUCKET_NAME');

    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>('AWS_SECRET_ACCESS_KEY'),
      },
    });

    this.rekognitionClient = new RekognitionClient({
      region: this.region,
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>('AWS_SECRET_ACCESS_KEY'),
      },
    });
  }

  async uploadFile(file: Express.Multer.File): Promise<{ url: string; key: string }> {
    const key = `${uuid()}-${file.originalname}`;

    // Charger et watermark l'image
    const image = sharp(file.buffer);
    const metadata = await image.metadata();

    const logoPath = path.join(__dirname, '..', 'assets', 'uty.png');
    const logoBuffer = fs.readFileSync(logoPath);

    const logoResized = await sharp(logoBuffer)
      .resize({
        width: Math.floor((metadata.width || 500) * 0.2),
        withoutEnlargement: true,
      })
      .toBuffer();

    const processedImage = await image
      .composite([
        {
          input: logoResized,
          gravity: 'southeast',
          blend: 'over', // possibilité de gérer la transparence
        },
      ])
      .toBuffer();

    // Étape 1 : upload temporaire pour analyse
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: processedImage,
        ContentType: file.mimetype,
      }),
    );

    // Étape 2 : analyse du contenu avec Rekognition
    const moderation = await this.rekognitionClient.send(
      new DetectModerationLabelsCommand({
        Image: {
          S3Object: { Bucket: this.bucketName, Name: key },
        },
        MinConfidence: 80, // seuil de confiance
      }),
    );

    if (moderation.ModerationLabels && moderation.ModerationLabels.length > 0) {
      console.log('⚠️ Image sensible détectée:', moderation.ModerationLabels);

      // Exemple : supprimer l’image si elle est problématique
      await this.deleteFile(key);

      throw new Error(
        `Image rejetée : contenu inapproprié détecté (${moderation.ModerationLabels.map(
          l => `${l.Name} (${l.Confidence?.toFixed(1)}%)`,
        ).join(', ')})`,
      );
    }

    // Étape 3 : si OK → garder l’image
    const url = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
    return { url, key };
  }

  async deleteFile(key: string): Promise<void> {
    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      }),
    );
  }
}

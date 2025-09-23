import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  readonly firestore: admin.firestore.Firestore;
  readonly messaging: admin.messaging.Messaging;

  constructor(private configService: ConfigService) {
    const serviceAccountBase64 = this.configService.get<string>(
      'FIREBASE_SERVICE_ACCOUNT_BASE64',
    );

    if (!serviceAccountBase64) {
      const errorMessage =
        "La variable d'environnement FIREBASE_SERVICE_ACCOUNT_BASE64 est introuvable. L'initialisation de Firebase a échoué.";
      this.logger.error(errorMessage);
      throw new Error(errorMessage);
    }

    // Empêcher la réinitialisation si l'application est déjà initialisée (utile pour les tests ou les rechargements à chaud)
    if (!admin.apps.length) {
      const serviceAccountString = Buffer.from(
        serviceAccountBase64,
        'base64',
      ).toString('utf-8');
      const serviceAccount = JSON.parse(serviceAccountString);

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      this.logger.log('Firebase Admin a été initialisé.');
    }

    this.firestore = admin.firestore();
    this.messaging = admin.messaging();
  }
}
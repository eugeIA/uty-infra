// import { Injectable } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { Strategy, Profile } from 'passport-facebook';

// @Injectable()
// export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
//   constructor() {
//     super({
//       clientID: process.env.FACEBOOK_APP_ID,
//       clientSecret: process.env.FACEBOOK_APP_SECRET,
//       callbackURL: process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:3000/auth/facebook/redirect',
//       profileFields: ['id', 'emails', 'name', 'displayName'],
//       scope: 'email',
//     });
//   }

//   async validate(
//     accessToken: string,
//     refreshToken: string,
//     profile: Profile,
//     done: Function,
//   ): Promise<any> {
//     const { id, emails, displayName } = profile;
//     const user = {
//       provider: 'facebook',
//       providerId: id,
//       email: emails?.[0]?.value,
//       name: displayName,
//     };
//     done(null, user);
//   }
// }
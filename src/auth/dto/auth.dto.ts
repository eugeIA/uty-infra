import { IsString, IsNotEmpty, IsMobilePhone, Length } from 'class-validator';

export class RequestOtpDto {
  // @IsMobilePhone({ message: 'Numéro de téléphone invalide' })
  @IsNotEmpty({ message: 'Le numéro de téléphone est requis' })
  phone: string;
}

export class VerifyOtpDto {
  // @IsMobilePhone('any', { message: 'Numéro de téléphone invalide' })
  @IsNotEmpty({ message: 'Le numéro de téléphone est requis' })
  phone: string;

  @IsString({ message: 'L\'OTP doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'L\'OTP est requis' })
  @Length(6, 6, { message: 'L\'OTP doit contenir 6 chiffres' })
  otp: string;
}

export class RegisterDto {
  // @IsMobilePhone('any', { message: 'Numéro de téléphone invalide' })
  @IsNotEmpty({ message: 'Le numéro de téléphone est requis' })
  phone: string;

  @IsString({ message: 'Le nom d\'utilisateur doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le nom d\'utilisateur est requis' })
  username: string;
}

export class LoginDto {
  // @IsMobilePhone(undefined)
  @IsNotEmpty({ message: 'Le numéro de téléphone est requis' })
  phone: string;
}

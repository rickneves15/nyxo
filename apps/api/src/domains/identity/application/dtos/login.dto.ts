import type { Email } from '../../enterprise/value-objects/email.vo';
import type { UserPublic } from './user-public.dto';

export interface LoginInput {
  email: Email;
  password: string;
}

export interface LoginOutput {
  accessToken: string;
  user: UserPublic;
}

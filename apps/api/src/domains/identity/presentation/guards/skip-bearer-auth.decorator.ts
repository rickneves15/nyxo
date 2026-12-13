import { SetMetadata } from '@nestjs/common';

export const SKIP_BEARER_AUTH = Symbol('skip-bearer-auth');
export const SkipBearerAuth = () => SetMetadata(SKIP_BEARER_AUTH, true);

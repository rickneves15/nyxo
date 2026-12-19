import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common'
import type { ProgressFailure } from '@/domains/production/application/repositories/progress.repository'

export function toProgressException(failure: ProgressFailure | 'forbidden', resource: string) {
  switch (failure) {
    case 'not-found':
      return new NotFoundException(`${resource} not found`)
    case 'forbidden':
      return new ForbiddenException('Only administrators of the team can perform this action')
    case 'invalid-transition':
      return new UnprocessableEntityException('The requested transition cannot be made')
    default:
      return new BadRequestException('Invalid request')
  }
}

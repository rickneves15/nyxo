import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common'
import type { ProgressFailure } from '@/domains/production/application/repositories/pilot-progress.repository'

export function toPilotProgressException(failure: ProgressFailure | 'forbidden', resource: string) {
  switch (failure) {
    case 'forbidden':
      return new ForbiddenException('Only administrators of the pilot team can change progress')
    case 'not-found':
      return new NotFoundException(`${resource} not found`)
    case 'invalid-transition':
      return new ConflictException(`${resource} cannot make this transition`)
  }
}

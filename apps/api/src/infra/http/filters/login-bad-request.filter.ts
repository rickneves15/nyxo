import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { BaseExceptionFilter } from '@nestjs/core'
import type { FastifyRequest } from 'fastify'
import { AUTH_PATH, LOGIN_ROUTE } from '@/infra/http/routes'

@Catch(HttpException)
export class LoginBadRequestFilter extends BaseExceptionFilter {
  override catch(exception: HttpException, host: ArgumentsHost): void {
    const request = host.switchToHttp().getRequest<FastifyRequest>()
    const response = exception.getResponse()

    // Fastify parser errors reach Nest as string-bodied HTTP exceptions before the login pipe runs.
    if (
      request.method === 'POST' &&
      request.routeOptions.url === `${AUTH_PATH}/${LOGIN_ROUTE}` &&
      exception.getStatus() === HttpStatus.BAD_REQUEST &&
      typeof response === 'string'
    ) {
      super.catch(new BadRequestException(response), host)
      return
    }

    super.catch(exception, host)
  }
}

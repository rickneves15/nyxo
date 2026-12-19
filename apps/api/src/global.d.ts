// Fastify declaration merging for @fastify/cookie and @fastify/multipart
import 'fastify'
import '@fastify/cookie'
import '@fastify/multipart'

declare module 'fastify' {
  interface FastifyRequest {
    cookies: { [cookieName: string]: string | undefined }
    isMultipart(): boolean
    parts(options?: {
      limits?: {
        files?: number
        fields?: number
        parts?: number
        fieldSize?: number
        fileSize?: number
      }
    }): AsyncIterable<{
      type: 'file' | 'field'
      fieldname: string
      filename?: string
      encoding?: string
      mimetype?: string
      toBuffer(): Promise<Buffer>
      file?: {
        bytes: Buffer
        mimeType: string
      }
      value?: string
      fieldnameTruncated?: boolean
      valueTruncated?: boolean
    }>
  }

  interface FastifyReply {
    cookies: { [cookieName: string]: string | undefined }
    setCookie(
      name: string,
      value: string,
      options?: import('@fastify/cookie').CookieSerializeOptions
    ): FastifyReply
    clearCookie(
      name: string,
      options?: import('@fastify/cookie').CookieSerializeOptions
    ): FastifyReply
  }

  interface FastifyInstance {
    multipartErrors: {
      RequestFileTooLargeError: new () => Error
    }
  }
}

import { readerReturnPath } from '../../lib/reader-url'
import { LoginForm } from './login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  return <LoginForm destination={readerReturnPath(next)} />
}

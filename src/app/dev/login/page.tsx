/*import { devLogin } from './_actions/dev-login'
import { VentlyButton } from '@/components/vently-button'
import { VentlyLogo } from '@/components/vently-logo'*/
import { redirect } from 'next/navigation'

export default function LoginPage() {

  redirect('/login')

  /*return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 flex flex-col items-center">
          <VentlyLogo />
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Dev Mode - Login
          </h2> 
          <form action={devLogin}>
            <VentlyButton type="submit">Login</VentlyButton>
          </form>
          <p className="text-sm text-center text-gray-500">
            This login route is only available in development mode. It bypasses the auth check and allows you to login as the root user.
          </p>
      </div>
    </div>
  )*/
}

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { config as configFile } from '@/configs/config'
 
// 1. Specify protected and public routes
const protectedRoutes = ['/events*']
 
export default async function middleware(req: NextRequest) {
  // 2. Check if the current route is protected or public
  const path = req.nextUrl.pathname

  const isProtectedRoute = protectedRoutes.some(route => {
    if (route.endsWith('*')) {
      const baseRoute = route.slice(0, -1);
      return path.startsWith(baseRoute);
    }
    return path === route;
  });
 
  // 3. Decrypt the session from the cookie
  const session = await getSession()
 
  // 4. Redirect to /login if the user is not authenticated
  if (isProtectedRoute && !session?.userId) {
    if (configFile.debug.bypassAuth) {
      return NextResponse.redirect(new URL('/dev/login', req.nextUrl))
    }
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }
 
  return NextResponse.next()
}
 
// Routes Middleware should not run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}
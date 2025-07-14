import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
 
// 1. Specify protected and public routes
const hostRoutes = ['/events*', '/dev*', '/host*']
const userRoutes = ['/tickets*', '/profile*']
const ventlyRoutes = ['/dev*']
 
export default async function middleware(req: NextRequest) {
  // 2. Check if the current route is protected or public
  const path = req.nextUrl.pathname

  // Match /a/{path}
  if (path.startsWith('/a/')) {
    const aPath = path.substring(3); // remove '/a/'
    const url = req.nextUrl.clone();
    url.pathname = '/';
    url.searchParams.set('path', aPath);

    return NextResponse.rewrite(url)
  }

  const isHostRoute = hostRoutes.some(route => {
    if (route.endsWith('*')) {
      const baseRoute = route.slice(0, -1);
      return path.startsWith(baseRoute);
        }
        return path === route;
      });

      const isUserRoute = userRoutes.some(route => {
        if (route.endsWith('*')) {
          const baseRoute = route.slice(0, -1);
          return path.startsWith(baseRoute);
        }
        return path === route;
      });

  const isVentlyRoute = ventlyRoutes.some(route => {
    if (route.endsWith('*')) {
      const baseRoute = route.slice(0, -1);
      return path.startsWith(baseRoute);
        }
        return path === route;
      });
 
  console.log(path, isHostRoute, isUserRoute, isVentlyRoute)

  // 3. Decrypt the session from the cookie
  const session = await getSession()
 
  // 4. Redirect to /login if the user is not authenticated
  if (isHostRoute && (!session?.userId || !session?.currentHostOrganizationId)) {
    return NextResponse.redirect(new URL(`/login?forHost=true&redirect=${encodeURIComponent(path)}`, req.nextUrl))
  }

  if (isUserRoute && !session?.userId) {
    return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(path)}`, req.nextUrl))
  }

  if (isVentlyRoute) {
    if (!session?.isVentlyAdmin) {
      return NextResponse.redirect(new URL(`/login?forVently=true&redirect=${encodeURIComponent(path)}`, req.nextUrl))
    }
  }
 
  return NextResponse.next()
}
 
// Routes Middleware should not run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
  runtime: 'nodejs',
}
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session/web-session'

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

  // 3. Decrypt the session from the cookie
  const session = await getSession()

  function logAuthRedirect(reason: string) {
    if (process.env.NODE_ENV === 'development') {
      console.info(`[middleware] auth redirect path=${path} reason=${reason} hasSession=${Boolean(session)} userId=${session?.userId ?? 'none'}`)
    }
  }

  // 4. Redirect to /login if the user is not authenticated
  if (isHostRoute && (!session?.userId || !session?.currentHostOrganizationId)) {
    logAuthRedirect('host_route_missing_session_or_org')
    return NextResponse.redirect(new URL(`/login?forHost=true&redirect=${encodeURIComponent(path)}`, req.nextUrl))
  }

  if (isUserRoute && !session?.userId) {
    logAuthRedirect('user_route_no_session')
    return NextResponse.redirect(new URL(`/login?redirect=${encodeURIComponent(path)}`, req.nextUrl))
  }

  if (isVentlyRoute) {
    if (!session?.isVentlyAdmin) {
      logAuthRedirect('vently_route_not_admin')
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
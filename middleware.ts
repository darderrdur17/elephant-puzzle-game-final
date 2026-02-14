import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

/**
 * Protects routes that require authentication.
 * - /dashboard, /play, /join, /class, /student: any signed-in user.
 * - /game-master, /class/create: TEACHER or ADMIN only.
 */
export default withAuth(
  function middleware(req) {
    const pathname = req.nextUrl.pathname
    const role = req.nextauth.token?.role as string | undefined

    const teacherOnlyPaths = pathname.startsWith('/game-master') || pathname === '/class/create'
    if (teacherOnlyPaths && role !== 'TEACHER' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    return NextResponse.next()
  },
  {
    pages: { signIn: '/auth/signin' },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/game-master/:path*',
    '/class/:path*',
    '/play',
    '/play/:path*',
    '/join/:path*',
    '/student/:path*',
  ],
}

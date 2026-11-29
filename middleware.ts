// middleware.ts (en la raíz del proyecto)
import { withAuth } from "next-auth/middleware"

export default withAuth({
  pages: {
    signIn: "/login",
  },
})

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/calendario/:path*',
    '/noticias/:path*',
    '/configuracion/:path*',
  ]
}
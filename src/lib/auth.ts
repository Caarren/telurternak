import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  },
  pages: {
    signIn: '/', // login di root page
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error('Username dan password wajib diisi')
        }
        const user = await db.user.findUnique({
          where: { username: credentials.username },
        })
        if (!user || !user.active) {
          throw new Error('Akun tidak ditemukan atau tidak aktif')
        }
        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) {
          throw new Error('Password salah')
        }
        // update last login
        await db.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })
        // log activity
        await db.activityLog.create({
          data: {
            userId: user.id,
            action: 'LOGIN',
            entityType: 'AUTH',
            entityId: user.id,
            description: `${user.username} masuk ke sistem`,
          },
        })
        return {
          id: user.id,
          name: user.name,
          email: user.email ?? undefined,
          role: user.role,
          username: user.username,
        } as any
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id
        token.role = (user as any).role
        token.username = (user as any).username
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).id = token.id
        ;(session.user as any).role = token.role
        ;(session.user as any).username = token.username
      }
      return session
    },
  },
}

// Helper untuk dapatkan user wajib-login dari request server-side
export async function requireUser() {
  const { getServerSession } = await import('next-auth')
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    throw new Error('UNAUTHORIZED')
  }
  return session.user as any
}

// Helper untuk dapatkan user admin saja
export async function requireAdmin() {
  const user = await requireUser()
  if (user.role !== 'ADMIN') {
    throw new Error('FORBIDDEN')
  }
  return user
}

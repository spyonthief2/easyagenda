import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { UserService } from '../services/UserService.js';

const userService = new UserService();

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const result = await userService.authenticateUser(
          credentials.email,
          credentials.password
        );

        if (result.success && result.data) {
          return {
            id: result.data.id,
            email: result.data.email,
            name: result.data.name,
            role: result.data.role,
            department: result.data.department,
            phone: result.data.phone,
          };
        }

        return null;
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          // Check if user exists
          let existingUser = await userService.getUserByEmail(user.email);
          
          if (!existingUser) {
            // Create new user from Google profile
            const result = await userService.createUser({
              email: user.email,
              name: user.name || profile?.name || 'Usuário Google',
              role: 'user',
            });
            
            if (!result.success) {
              console.error('Error creating Google user:', result.errors);
              return false;
            }
            
            existingUser = result.data;
          }

          if (!existingUser.isActive) {
            return false;
          }

          // Update user object with database info
          user.id = existingUser.id;
          user.role = existingUser.role;
          user.department = existingUser.department;
          user.phone = existingUser.phone;

          return true;
        } catch (error) {
          console.error('Error in Google sign in:', error);
          return false;
        }
      }

      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role;
        token.department = user.department;
        token.phone = user.phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub;
        session.user.role = token.role;
        session.user.department = token.department;
        session.user.phone = token.phone;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);


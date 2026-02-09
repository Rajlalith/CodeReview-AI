import NextAuth from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';

const clientId = process.env.GITHUB_CLIENT_ID;
const clientSecret = process.env.GITHUB_CLIENT_SECRET;
const secret = process.env.NEXTAUTH_SECRET;

if (!clientId || !clientSecret || !secret) {
  throw new Error('Missing required environment variables for NextAuth');
}

export const authOptions = {
  providers: [
    GitHubProvider({
      clientId,
      clientSecret,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  secret,
  pages: {
    signIn: '/auth/signin',
    error: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account, profile }: any) {
      try {
        // Call backend to create/update user in database
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        console.log('Syncing user with backend:', apiUrl);
        
        const response = await fetch(`${apiUrl}/api/users/sync-github`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            githubId: String(profile.id),
            email: profile.email,
            name: profile.name,
            githubLogin: profile.login,
            avatar: profile.avatar_url,
          }),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          console.error('Backend sync failed:', response.status, data);
          return false;
        }
        
        console.log('User synced successfully:', data.user);
        return true;
      } catch (error) {
        console.error('SignIn callback error:', error);
        return false;
      }
    },
    async jwt({ token, account }: any) {
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }: any) {
      session.accessToken = token.accessToken;
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };

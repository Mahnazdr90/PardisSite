import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SignInForm } from '@/components/account/AuthForms';
import { SignInShell } from '@/components/account/SignInShell';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'ورود' };

export default async function SignInPage() {
  if (await currentUser()) redirect('/panel/');
  return (
    <SignInShell title="ورود به حساب" description="با شمارهٔ همراه و رمز عبور خود وارد شوید.">
      <SignInForm />
    </SignInShell>
  );
}

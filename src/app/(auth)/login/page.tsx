import { Metadata } from "next";
import { LoginForm } from "./_components/login-form";
import { getSession } from "@/lib/session";
import { Suspense } from 'react';

export const dynamic = 'force-dynamic'; 

export const metadata: Metadata = {
  title: "Vently :: Login",
  description: "Sign in to your Vently account to access events and features.",
};

export default async function LoginPage({searchParams}: {searchParams: Promise<{ [key: string]: string | undefined }>}) {


const {forHost, redirect, forVently, newOrg} = await searchParams;

  const isForHost = forHost === 'true' ? true : false;
  const redirectPath = redirect ? redirect : undefined;
  const isForVently = forVently === 'true' ? true : false;
  let isNewOrg = newOrg === 'true' ? true : false;

  const session = await getSession()
  console.log("session", session)
  console.log("isForHost", isForHost)
  console.log("isForVently", isForVently)
  console.log("redirectPath", redirectPath)
  console.log("newOrg", newOrg)

  if (isNewOrg && !session) {
    isNewOrg = false;
  }

  return (
        <Suspense>
          <LoginForm isLoggedIn={session !== null && session.userId !== undefined} isForHost={isForHost} isForVently={isForVently} redirectPath={redirectPath} isVentlyAdmin={session?.isVentlyAdmin} isNewOrg={isNewOrg} />
        </Suspense>
  );
}
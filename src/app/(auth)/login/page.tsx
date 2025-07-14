export const dynamic = 'force-dynamic'
import { LoginForm } from "./_components/login-form";
import { getSession } from "@/lib/session";
import { Suspense } from 'react';
import { config } from "@/configs/config";
 
export default async function LoginPage() {

  const session = await getSession()

  return (
        <Suspense>
          <LoginForm isLoggedIn={session !== null && session.userId !== undefined} isVentlyAdmin={session?.isVentlyAdmin} apiKey={config.googleMaps.mapsApiKey} />
        </Suspense>
  );
}
import { safeRedirectPath } from "@/lib/utils/safe-redirect";
import { LoginCard } from "./login-card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    redirectTo?: string | string[];
    aviso?: string | string[];
  }>;
}) {
  const { redirectTo, aviso } = await searchParams;
  const target = safeRedirectPath(
    Array.isArray(redirectTo) ? redirectTo[0] : redirectTo,
  );
  return <LoginCard redirectTo={target} linkFailed={aviso === "enlace"} />;
}

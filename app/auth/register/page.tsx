import { safeRedirectPath } from "@/lib/utils/safe-redirect";
import { RegisterCard } from "./register-card";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string | string[] }>;
}) {
  const { redirectTo } = await searchParams;
  const target = safeRedirectPath(
    Array.isArray(redirectTo) ? redirectTo[0] : redirectTo,
  );
  return <RegisterCard redirectTo={target} />;
}

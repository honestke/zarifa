import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const u = await getSessionUser();
  if (u && !u.profile.suspended) redirect(next ?? "/dashboard");
  return (
    <AuthShell title="Welcome back" intro="Log in to manage your listings, enquiries and saved products.">
      {sp.suspended && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">This account has been suspended. Please contact Zarifa.</p>}
      <LoginForm next={next} />
    </AuthShell>
  );
}

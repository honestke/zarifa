import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function RegisterPage(props: PageProps<"/register">) {
  const sp = await props.searchParams;
  if (await getSessionUser()) redirect("/dashboard");
  const role = sp.role === "seller" ? "seller" : "buyer";
  return (
    <AuthShell title={role === "seller" ? "Start selling on Zarifa" : "Create your Zarifa account"} intro="Free to join. Buyers can also browse without an account.">
      <RegisterForm role={role} next={typeof sp.next === "string" ? sp.next : undefined} />
    </AuthShell>
  );
}

import { requireUser } from "@/lib/auth";
import { ProfileForm } from "@/components/forms/profile-form";

export const metadata = { title: "Profile" };

export default async function ProfilePage(props: PageProps<"/dashboard/profile">) {
  const user = await requireUser("/dashboard/profile");
  const welcome = (await props.searchParams).welcome;
  return (
    <div>
      <h1 className="text-3xl">Profile</h1>
      <p className="mt-1 text-sm text-muted">{user.email}</p>
      {welcome && <p className="mt-4 rounded-xl bg-leaf-100 px-4 py-3 text-sm text-forest-800">Your seller account is ready. Add your location and contact numbers so buyers can reach you.</p>}
      <div className="card mt-6 p-5 sm:p-7"><ProfileForm profile={user.profile} /></div>
    </div>
  );
}

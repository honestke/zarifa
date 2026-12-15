import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getRepo } from "@/lib/db";
import { sellerName, timeAgo } from "@/lib/format";
import { setUserAction } from "@/app/actions/admin";

export default async function AdminUsers(props: PageProps<"/admin/users">) {
  const me = await requireAdmin();
  const sp = await props.searchParams;
  const role = typeof sp.role === "string" ? sp.role : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const verification = sp.verification === "1";
  const users = await (await getRepo()).listProfiles({ role: role || undefined, q, verification });
  return (
    <div>
      <h1 className="text-3xl">Users & sellers</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {[["", "All"], ["seller", "Sellers"], ["buyer", "Buyers"], ["admin", "Admins"]].map(([k, l]) => (
          <Link key={k} href={`/admin/users${k ? `?role=${k}` : ""}`} className={`chip px-3 py-1.5 ${role === k && !verification ? "bg-forest-700 text-white" : "bg-white ring-1 ring-line"}`}>{l}</Link>
        ))}
        <Link href="/admin/users?verification=1" className={`chip px-3 py-1.5 ${verification ? "bg-forest-700 text-white" : "bg-white ring-1 ring-line"}`}>Verification requests</Link>
        <form className="ml-auto flex gap-2">{role && <input type="hidden" name="role" value={role} />}<input name="q" defaultValue={q} placeholder="Name, email or county" className="field !py-2" /><button className="btn-light btn-sm">Search</button></form>
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-cream text-xs text-muted uppercase"><tr><th className="p-3">User</th><th className="p-3">Location</th><th className="p-3">Role</th><th className="p-3">Verification</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="align-top">
                <td className="p-3">
                  <p className="font-medium">{u.role === "buyer" ? u.displayName : <Link className="hover:text-forest-700" href={`/sellers/${u.id}`}>{sellerName(u)}</Link>} {u.isSample && <span className="chip bg-earth-100 text-earth-600">Sample</span>}</p>
                  <p className="text-xs text-muted">{u.isSample ? "no email (sample)" : u.email} · joined {timeAgo(u.createdAt)}</p>
                </td>
                <td className="p-3 text-xs text-muted">{[u.town, u.county].filter(Boolean).join(", ") || "—"}</td>
                <td className="p-3">
                  <form action={setUserAction} className="flex gap-1">
                    <input type="hidden" name="id" value={u.id} /><input type="hidden" name="field" value="role" />
                    <select name="value" defaultValue={u.role} className="field !w-auto !py-1 text-sm" disabled={u.id === me.id} aria-label="Role"><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option></select>
                    {u.id !== me.id && <button className="btn-light btn-sm">Set</button>}
                  </form>
                </td>
                <td className="p-3">
                  {u.role !== "buyer" && (
                    <form action={setUserAction}>
                      <input type="hidden" name="id" value={u.id} /><input type="hidden" name="field" value="verified" /><input type="hidden" name="value" value={String(!u.verified)} />
                      {u.verificationRequested && !u.verified && <p className="mb-1 text-xs font-semibold text-earth-600">Requested</p>}
                      <button className={u.verified ? "btn-light btn-sm" : "btn-primary btn-sm"}>{u.verified ? "Revoke verification" : "Verify seller"}</button>
                    </form>
                  )}
                </td>
                <td className="p-3">
                  {u.id !== me.id && (
                    <form action={setUserAction}>
                      <input type="hidden" name="id" value={u.id} /><input type="hidden" name="field" value="suspended" /><input type="hidden" name="value" value={String(!u.suspended)} />
                      <button className={u.suspended ? "btn-primary btn-sm" : "btn-danger btn-sm"}>{u.suspended ? "Reinstate" : "Suspend"}</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="p-8 text-center text-sm text-muted">No users found.</p>}
      </div>
      <p className="mt-3 text-xs text-muted">Verify sellers only after checking their identity and business details. Suspending a seller hides all their listings.</p>
    </div>
  );
}

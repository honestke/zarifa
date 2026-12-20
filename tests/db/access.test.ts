import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { anon, approvedListing, as, createDb, createUser, seedCategory, user } from "./harness";

let db: PGlite;
let admin: { id: string; email: string };
let seller: { id: string; email: string };
let otherSeller: { id: string; email: string };
let buyer: { id: string; email: string };

beforeAll(async () => {
  db = await createDb();
  await seedCategory(db);
  admin = await createUser(db, { role: "admin" });
  seller = await createUser(db, { role: "seller", email: "seller@farm.test" });
  otherSeller = await createUser(db, { role: "seller" });
  buyer = await createUser(db, { email: "buyer@example.test" });
});

const denied = /permission denied|row-level security|violates|admins only/i;

describe("profiles", () => {
  it("are public, but nobody can read emails through the API", async () => {
    const rows = await as(db, anon, (tx) => tx.query(`select id, display_name from public.profiles`));
    expect(rows.rows.length).toBeGreaterThanOrEqual(4);

    for (const who of [anon, user(buyer.id), user(admin.id)]) {
      await expect(as(db, who, (tx) => tx.query(`select email from public.profiles`))).rejects.toThrow(/permission denied/);
      await expect(as(db, who, (tx) => tx.query(`select * from public.profiles`))).rejects.toThrow(/permission denied/);
    }
  });

  it("emails are available to admins only, through admin_profile_emails", async () => {
    const res = await as(db, user(admin.id), (tx) =>
      tx.query<{ id: string; email: string }>(`select * from public.admin_profile_emails(term => 'farm')`),
    );
    expect(res.rows).toEqual([{ id: seller.id, email: "seller@farm.test" }]);

    await expect(as(db, user(buyer.id), (tx) => tx.query(`select * from public.admin_profile_emails()`))).rejects.toThrow(
      /admins only/,
    );
    await expect(as(db, anon, (tx) => tx.query(`select * from public.admin_profile_emails()`))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("a user cannot make themselves admin, verified, or a sample account", async () => {
    await expect(
      as(db, user(buyer.id), (tx) => tx.query(`update public.profiles set role = 'admin' where id = $1`, [buyer.id])),
    ).rejects.toThrow(/not allowed to change role/);

    await as(db, user(buyer.id), (tx) =>
      tx.query(`update public.profiles set verified = true, suspended = false, is_sample = true, display_name = 'Amina' where id = $1`, [
        buyer.id,
      ]),
    );
    const p = await db.query<Record<string, unknown>>(`select verified, is_sample, display_name from public.profiles where id = $1`, [
      buyer.id,
    ]);
    expect(p.rows[0]).toEqual({ verified: false, is_sample: false, display_name: "Amina" });
  });

  it("a user cannot edit someone else's profile", async () => {
    await as(db, user(buyer.id), (tx) => tx.query(`update public.profiles set display_name = 'hacked' where id = $1`, [seller.id]));
    const p = await db.query<{ display_name: string }>(`select display_name from public.profiles where id = $1`, [seller.id]);
    expect(p.rows[0].display_name).not.toBe("hacked");
  });

  it("an admin can verify and suspend users", async () => {
    const target = await createUser(db, { role: "seller" });
    await as(db, user(admin.id), (tx) => tx.query(`update public.profiles set verified = true where id = $1`, [target.id]));
    const p = await db.query<{ verified: boolean }>(`select verified from public.profiles where id = $1`, [target.id]);
    expect(p.rows[0].verified).toBe(true);
  });
});

describe("listings", () => {
  const insert = `insert into public.listings (slug, seller_id, title, category_slug, price, unit, quantity, county, lat, lng, moderation, featured)
    values ($1, $2, 'Tomatoes', 'maize', 100, 'crate', 5, 'Kiambu', -1.171234, 36.835678, 'approved', true) returning id`;

  it("a seller's new listing waits for review, is not featured, and has rounded coordinates", async () => {
    const res = await as(db, user(seller.id), (tx) => tx.query<{ id: string }>(insert, ["tomatoes-1", seller.id]));
    const row = await db.query<Record<string, unknown>>(`select moderation, featured, lat, lng from public.listings where id = $1`, [
      res.rows[0].id,
    ]);
    expect(row.rows[0]).toEqual({ moderation: "pending", featured: false, lat: -1.17, lng: 36.84 });
  });

  it("buyers cannot create listings, and nobody can list as someone else", async () => {
    await expect(as(db, user(buyer.id), (tx) => tx.query(insert, ["b-1", buyer.id]))).rejects.toThrow(denied);
    await expect(as(db, user(seller.id), (tx) => tx.query(insert, ["s-1", otherSeller.id]))).rejects.toThrow(denied);
  });

  it("pending listings are visible to the owner and admins only", async () => {
    const pending = await as(db, user(seller.id), (tx) => tx.query<{ id: string }>(insert, ["tomatoes-2", seller.id]));
    const id = pending.rows[0].id;
    const count = async (who: Parameters<typeof as>[1]) =>
      (await as(db, who, (tx) => tx.query(`select id from public.listings where id = $1`, [id]))).rows.length;
    expect(await count(anon)).toBe(0);
    expect(await count(user(buyer.id))).toBe(0);
    expect(await count(user(otherSeller.id))).toBe(0);
    expect(await count(user(seller.id))).toBe(1);
    expect(await count(user(admin.id))).toBe(1);
  });

  it("a seller cannot approve, feature or give away their listing", async () => {
    const pending = await as(db, user(seller.id), (tx) => tx.query<{ id: string }>(insert, ["tomatoes-3", seller.id]));
    const id = pending.rows[0].id;
    await as(db, user(seller.id), (tx) =>
      tx.query(`update public.listings set moderation = 'approved', featured = true, views = 9999 where id = $1`, [id]),
    );
    await as(db, user(seller.id), (tx) => tx.query(`update public.listings set seller_id = $2 where id = $1`, [id, otherSeller.id]));
    const row = await db.query<Record<string, unknown>>(`select moderation, featured, views, seller_id from public.listings where id = $1`, [id]);
    expect(row.rows[0]).toEqual({ moderation: "pending", featured: false, views: 0, seller_id: seller.id });
  });

  it("an admin's approval cannot be undone into approval of a removed listing by the seller", async () => {
    const id = await approvedListing(db, seller.id);
    await as(db, user(admin.id), (tx) => tx.query(`update public.listings set moderation = 'removed' where id = $1`, [id]));
    await as(db, user(seller.id), (tx) => tx.query(`update public.listings set moderation = 'pending', title = 'Fresh maize' where id = $1`, [id]));
    const row = await db.query<{ moderation: string }>(`select moderation from public.listings where id = $1`, [id]);
    expect(row.rows[0].moderation).toBe("removed");
  });

  it("other sellers cannot edit or delete a listing", async () => {
    const id = await approvedListing(db, seller.id);
    await as(db, user(otherSeller.id), (tx) => tx.query(`update public.listings set price = 1 where id = $1`, [id]));
    await as(db, user(otherSeller.id), (tx) => tx.query(`delete from public.listings where id = $1`, [id]));
    const row = await db.query<{ price: string }>(`select price from public.listings where id = $1`, [id]);
    expect(Number(row.rows[0].price)).toBe(4200);
  });

  it("listings of suspended sellers disappear from the public site", async () => {
    const s = await createUser(db, { role: "seller" });
    const id = await approvedListing(db, s.id);
    const visible = async () => (await as(db, anon, (tx) => tx.query(`select id from public.listings where id = $1`, [id]))).rows.length;
    expect(await visible()).toBe(1);
    await as(db, user(admin.id), (tx) => tx.query(`update public.profiles set suspended = true where id = $1`, [s.id]));
    expect(await visible()).toBe(0);
  });

  it("the public view counter only counts approved listings", async () => {
    const id = await approvedListing(db, seller.id);
    await as(db, anon, (tx) => tx.query(`select public.increment_listing_views($1)`, [id]));
    const row = await db.query<{ views: number }>(`select views from public.listings where id = $1`, [id]);
    expect(row.rows[0].views).toBe(1);
  });
});

describe("enquiries", () => {
  const send = `insert into public.enquiries (listing_id, seller_id, buyer_id, name, phone, message) values ($1, $2, $3, 'Wanjiru', '254712345678', 'Is it available?')`;

  it("anyone can enquire about a listing, and only its seller receives it", async () => {
    const id = await approvedListing(db, seller.id);
    await as(db, anon, (tx) => tx.query(send, [id, seller.id, null]));
    await as(db, user(buyer.id), (tx) => tx.query(send, [id, seller.id, buyer.id]));

    const read = async (who: Parameters<typeof as>[1]) =>
      (await as(db, who, (tx) => tx.query(`select id from public.enquiries where listing_id = $1`, [id]))).rows.length;
    expect(await read(user(seller.id))).toBe(2);
    expect(await read(user(buyer.id))).toBe(1);
    expect(await read(user(otherSeller.id))).toBe(0);
    expect(await read(anon)).toBe(0);
    expect(await read(user(admin.id))).toBe(2);
  });

  it("cannot be sent to a seller who does not own the listing, or in another buyer's name", async () => {
    const id = await approvedListing(db, seller.id);
    await expect(as(db, anon, (tx) => tx.query(send, [id, otherSeller.id, null]))).rejects.toThrow(denied);
    await expect(as(db, anon, (tx) => tx.query(send, [null, otherSeller.id, null]))).rejects.toThrow(denied);
    await expect(as(db, user(otherSeller.id), (tx) => tx.query(send, [id, seller.id, buyer.id]))).rejects.toThrow(denied);
  });

  it("sellers can change the status but not what the buyer wrote", async () => {
    const id = await approvedListing(db, seller.id);
    await as(db, anon, (tx) => tx.query(send, [id, seller.id, null]));
    await as(db, user(seller.id), (tx) => tx.query(`update public.enquiries set status = 'replied' where listing_id = $1`, [id]));
    await expect(
      as(db, user(seller.id), (tx) => tx.query(`update public.enquiries set message = 'changed' where listing_id = $1`, [id])),
    ).rejects.toThrow(/permission denied/);
    const row = await db.query<{ status: string; message: string }>(`select status, message from public.enquiries where listing_id = $1`, [id]);
    expect(row.rows[0]).toEqual({ status: "replied", message: "Is it available?" });
  });
});

describe("reports, messages and subscribers", () => {
  it("reports cannot be filed in someone else's name and are read by admins only", async () => {
    const id = await approvedListing(db, seller.id);
    const report = `insert into public.reports (listing_id, reporter_id, reason) values ($1, $2, 'Fake listing')`;
    await as(db, user(buyer.id), (tx) => tx.query(report, [id, buyer.id]));
    await as(db, anon, (tx) => tx.query(report, [id, null]));
    await expect(as(db, user(buyer.id), (tx) => tx.query(report, [id, otherSeller.id]))).rejects.toThrow(denied);

    expect((await as(db, user(seller.id), (tx) => tx.query(`select id from public.reports`))).rows).toHaveLength(0);
    expect((await as(db, user(admin.id), (tx) => tx.query(`select id from public.reports where listing_id = $1`, [id]))).rows).toHaveLength(2);
  });

  it("contact messages and subscribers are write-only for the public", async () => {
    await as(db, anon, (tx) =>
      tx.query(`insert into public.contact_messages (name, email, subject, message) values ('Otieno', 'o@example.test', 'Bulk order', 'Hello')`),
    );
    await as(db, anon, (tx) => tx.query(`insert into public.newsletter_subscribers (email) values ('news@example.test')`));
    expect((await as(db, anon, (tx) => tx.query(`select * from public.contact_messages`))).rows).toHaveLength(0);
    expect((await as(db, user(buyer.id), (tx) => tx.query(`select * from public.newsletter_subscribers`))).rows).toHaveLength(0);
    expect((await as(db, user(admin.id), (tx) => tx.query(`select * from public.contact_messages`))).rows).toHaveLength(1);
  });

  it("the newsletter refuses junk addresses", async () => {
    for (const email of ["not-an-email", "a@b", `${"x".repeat(250)}@example.test`]) {
      await expect(as(db, anon, (tx) => tx.query(`insert into public.newsletter_subscribers (email) values ($1)`, [email]))).rejects.toThrow(
        denied,
      );
    }
  });

  it("only admins change site settings", async () => {
    await expect(
      as(db, user(seller.id), (tx) => tx.query(`insert into public.site_settings (key, value) values ('settings', '{}')`)),
    ).rejects.toThrow(denied);
    await as(db, user(admin.id), (tx) => tx.query(`insert into public.site_settings (key, value) values ('settings', '{}')`));
  });
});

describe("listing images", () => {
  it("users upload only into their own folder", async () => {
    const put = `insert into storage.objects (bucket_id, name) values ('listing-images', $1)`;
    await as(db, user(seller.id), (tx) => tx.query(put, [`${seller.id}/photo.jpg`]));
    await expect(as(db, user(seller.id), (tx) => tx.query(put, [`${otherSeller.id}/photo.jpg`]))).rejects.toThrow(denied);
    await expect(as(db, anon, (tx) => tx.query(put, [`anything/photo.jpg`]))).rejects.toThrow(denied);
  });
});

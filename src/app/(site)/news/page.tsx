import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { FieldPostCard } from "@/components/eco";
import { InstagramIcon } from "@/components/icons";
import { FIELD_POSTS, INSTAGRAM_URL } from "@/lib/ecosystem";
import { getRepo } from "@/lib/db";

export const metadata: Metadata = {
  title: "News & field journal",
  description: "Stories, insights and updates from Zarifa farms and projects.",
};

export default async function NewsPage(props: PageProps<"/news">) {
  const topic = (await props.searchParams).topic;
  const topics = [...new Set(FIELD_POSTS.map((p) => p.topic))];
  const posts = typeof topic === "string" && topics.includes(topic) ? FIELD_POSTS.filter((p) => p.topic === topic) : FIELD_POSTS;
  const settings = await (await getRepo()).getSettings();
  const ig = settings.social.instagram || INSTAGRAM_URL;
  return (
    <>
      <PageHeader
        eyebrow="News & field journal"
        title={<>Moments from <em className="text-leaf-400">Zarifa farms.</em></>}
        intro="Stories, numbers and updates from the field, straight from Zarifa's Instagram."
        image="/instagram/DZfD_w_DXX9.jpg"
        crumbs={[["/news", "News"]]}
      >
        <a href={ig} target="_blank" rel="noopener noreferrer" className="btn-light mt-6 inline-flex"><InstagramIcon className="h-4 w-4" /> Follow @zarifa.systems</a>
      </PageHeader>
      <div className="container-z py-12">
        <nav aria-label="Topics" className="flex flex-wrap gap-2">
          <Link href="/news" className={`rounded-full border px-4 py-1.5 text-sm font-medium ${posts === FIELD_POSTS ? "border-forest-700 bg-forest-700 text-white" : "border-line bg-white hover:border-forest-700"}`}>All</Link>
          {topics.map((t) => (
            <Link key={t} href={`/news?topic=${encodeURIComponent(t)}`} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${topic === t ? "border-forest-700 bg-forest-700 text-white" : "border-line bg-white hover:border-forest-700"}`}>{t}</Link>
          ))}
        </nav>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {posts.map((p) => <FieldPostCard key={p.id} p={p} />)}
        </div>
      </div>
    </>
  );
}

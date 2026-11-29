import Link from "next/link";

import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { publicGet } from "@/lib/api/server";
import type { Page } from "@/lib/api/shared";
import { formatDate } from "@/lib/dates";

interface StorySummary {
  _id: string;
  title: string;
  body: string;
  tags: string[];
  publishedAt?: string | null;
  author: { id: string | null; name: string };
  likes: number;
}

/** Latest published posts (GET /api/posts, public). Cached without cookies and refreshed every 5 minutes. */
async function loadStories(): Promise<StorySummary[] | null> {
  try {
    const page = await publicGet<Page<StorySummary>>("/posts", { query: { limit: 3, sort: "newest" }, revalidate: 300 });
    return page.items;
  } catch {
    return null;
  }
}

const excerpt = (text: string) => (text.length > 140 ? `${text.slice(0, 140).trimEnd()}…` : text);

/** Home "recent stories" section (server component). */
export async function RecentStories() {
  const stories = await loadStories();

  return (
    <section aria-labelledby="stories-heading" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="stories-heading" className="text-headline font-bold">
          Recent stories
        </h2>
        <Button asChild variant="ghost">
          <Link href="/blog">All stories</Link>
        </Button>
      </div>
      {stories === null ? (
        <EmptyState title="Stories are taking a break" description="We could not load stories right now. Check back in a few minutes." />
      ) : stories.length === 0 ? (
        <EmptyState
          title="No stories yet"
          description="Be the first to share a trip with the community."
          action={
            <Button asChild>
              <Link href="/blog">Write a story</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-3">
          {stories.map((story) => (
            <li key={story._id}>
              <Link
                href={`/blog/${story._id}`}
                className="flex h-full flex-col gap-2 rounded-card bg-surface p-6 transition-colors hover:bg-tint-sage"
              >
                {story.tags[0] ? (
                  <span className="w-fit rounded-pill bg-tint-sand px-3 py-1 text-caption font-semibold">#{story.tags[0]}</span>
                ) : null}
                <span className="text-title font-semibold">{story.title}</span>
                <span className="text-body text-ink-muted">{excerpt(story.body)}</span>
                <span className="mt-auto pt-2 text-caption text-ink-muted">
                  {story.author.name}
                  {story.publishedAt ? ` · ${formatDate(story.publishedAt)}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

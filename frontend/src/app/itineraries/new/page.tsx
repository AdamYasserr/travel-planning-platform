import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { AuthHydrator } from "@/features/auth/auth-hydrator";
import { requireUser } from "@/features/auth/server";
import { CreateItineraryForm } from "@/features/itineraries/components/create-itinerary-form";

export const metadata: Metadata = {
  title: "Create an itinerary",
};

export const dynamic = "force-dynamic";

export default async function NewItineraryPage() {
  const user = await requireUser("/itineraries/new");

  return (
    <AuthHydrator user={user}>
      <main className="mx-auto w-full max-w-prose px-4 py-10">
        <PageHeader
          title="Create an itinerary"
          description="Start with a title, the countries you’ll visit, and your start date."
          back={{ href: "/itineraries", label: "Back to my itineraries" }}
        />

        <section className="rounded-card bg-surface p-6">
          <CreateItineraryForm />
        </section>
      </main>
    </AuthHydrator>
  );
}
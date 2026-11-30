import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { CreateAirlineForm } from "@/features/airline-moderator/components/create-airline-form";

export const metadata: Metadata = { title: "New airline" };

export default function NewAirlinePage() {
  return (
    <>
      <PageHeader title="New airline" description="Create an airline, then link a moderator to it from Accounts." />
      <CreateAirlineForm />
    </>
  );
}

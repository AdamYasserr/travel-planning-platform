import { redirect } from "next/navigation";

import { roleOf } from "@/features/auth/roles";
import { requireUser } from "@/features/auth/server";

/** /moderator: sends each moderator to their own dashboard; everyone else (and unlinked moderators) gets 403. */
export default async function ModeratorHome() {
  const user = await requireUser("/moderator");
  const role = roleOf(user);
  if (role === "airline_moderator") redirect("/moderator/airline");
  if (role === "hotel_moderator") redirect("/moderator/hotel");
  redirect("/403");
}

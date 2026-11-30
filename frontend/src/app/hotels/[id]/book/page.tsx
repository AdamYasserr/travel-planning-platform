
import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/features/auth/server";
import { serverApi } from "@/lib/api/server";
import { ErrorState, EmptyState } from "@/components/shared/states";
import { HotelBookingForm } from "@/features/hotels/components/hotel-booking-form";
import type { AvailableRooms, HotelDetails } from "@/features/hotels/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book your stay",
};

type Params = Record<string, string | string[] | undefined>;

export default async function BookHotel({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const { id } = await params;
  const raw = await searchParams;

  const get = (key: string) =>
    typeof raw[key] === "string" ? (raw[key] as string) : "";

  const checkIn = get("checkIn");
  const checkOut = get("checkOut");
  const guests = Number(get("guests"));

  const roomIds = [
    ...new Set(get("roomIds").split(",").filter(Boolean)),
  ];

  const path = `/hotels/${encodeURIComponent(id)}`;

  const back = `${path}?${new URLSearchParams({
    checkIn,
    checkOut,
    guests: String(guests || 1),
  })}`;

  const current = `${path}/book?${new URLSearchParams({
    checkIn,
    checkOut,
    guests: String(guests),
    roomIds: roomIds.join(","),
  })}`;

  await requireRole(current, ["user"]);

  const validDate = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;

  if (
    !validDate(checkIn) ||
    !validDate(checkOut) ||
    checkIn < new Date().toISOString().slice(0, 10) ||
    checkOut <= checkIn ||
    !Number.isSafeInteger(guests) ||
    guests < 1 ||
    !roomIds.length
  ) {
    return (
      <main className="mx-auto max-w-content space-y-4 p-6">
        <EmptyState title="Choose valid dates and rooms first" />
        <Link className="underline" href={back}>
          Return to room selection
        </Link>
      </main>
    );
  }

  let hotel: HotelDetails;
  let available: AvailableRooms;

  try {
    [hotel, available] = await Promise.all([
      serverApi.get<HotelDetails>(path),
      serverApi.get<AvailableRooms>(
        `${path}/rooms/available`,
        {
          query: { checkIn, checkOut },
        }
      ),
    ]);
  } catch (error) {
    return (
      <main className="mx-auto max-w-content space-y-4 p-6">
        <ErrorState error={error} />

        <Link href={current} className="underline">
          Try again
        </Link>

        {" · "}

        <Link href={back} className="underline">
          Return to room selection
        </Link>
      </main>
    );
  }

  const rooms = roomIds.flatMap((roomId) =>
    available.items.filter((room) => room.id === roomId)
  );

  if (rooms.length !== roomIds.length) {
    return (
      <main className="mx-auto max-w-content space-y-4 p-6">
        <EmptyState
          title="Some selected rooms are no longer available"
          description="Select available rooms again."
        />

        <Link href={back} className="underline">
          Return to room selection
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-content space-y-6 px-4 py-8 sm:px-6">
      <Link href={back} className="underline">
        Back to room selection
      </Link>

      <h1 className="text-headline font-bold">
        Book your stay at {hotel.name}
      </h1>

      <HotelBookingForm
        hotelId={id}
        rooms={rooms}
        guests={guests}
        checkIn={checkIn}
        checkOut={checkOut}
        back={back}
      />
    </main>
  );
}

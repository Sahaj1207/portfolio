import { fetchContributions, savedContributions } from "@/lib/contributions";

/** The calendar, refreshed at most every six hours, so the page stays static but the squares don't go stale. */
export const dynamic = "force-static";
export const revalidate = 21600;

export async function GET() {
  try {
    return Response.json(await fetchContributions({ cache: "no-store" }));
  } catch (e) {
    // After the build, a failure keeps the last good answer instead of replacing it with an old one.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    return Response.json(savedContributions());
  }
}

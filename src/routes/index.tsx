import { createFileRoute } from "@tanstack/react-router";
import { PartnerCollect } from "@/components/partner-collect";
import { listSpots } from "@/lib/spots";

export const Route = createFileRoute("/")({
  loader: () => listSpots(),
  component: Home,
});

function Home() {
  const initialSpots = Route.useLoaderData();
  return <PartnerCollect initialSpots={initialSpots} />;
}

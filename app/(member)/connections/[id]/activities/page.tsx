import { requireParticipant } from "@/src/modules/connections";
import { GameList } from "@/src/modules/games/ui";
export const dynamic = "force-dynamic";
export default async function ActivitiesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireParticipant(id);
  return <GameList connectionId={id} />;
}

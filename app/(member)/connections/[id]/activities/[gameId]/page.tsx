import { notFound } from "next/navigation";
import { getGame } from "@/src/modules/games";
import { GameView } from "@/src/modules/games/ui";
export const dynamic = "force-dynamic";
export default async function ActivityPage({ params }: { params: Promise<{ id: string; gameId: string }> }) {
  const { id, gameId } = await params;
  const game = await getGame(gameId);
  if (game.connection_id !== id) notFound();
  return <GameView gameId={gameId} />;
}

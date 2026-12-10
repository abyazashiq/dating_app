import "server-only";
import { handleApi } from "@/src/core/api";
import { actOnGame, createGame, getGame, listGames } from "./service";
type Context = { params: Promise<{ id: string; roundId?: string }> };
export function gamesRoute(action: string) {
  return async (request: Request, context: Context) => {
    const { id, roundId } = await context.params;
    return handleApi(async () => {
      if (action === "list") return listGames(id);
      if (action === "create") return createGame(id, await request.json());
      if (action === "get") return getGame(id);
      return actOnGame(id, action, await request.json(), roundId);
    })(request);
  };
}

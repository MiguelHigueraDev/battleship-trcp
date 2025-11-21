import type { GameState } from "@miguelhigueradev/game-logic";

const games = new Map<string, GameState>();

export function saveGame(game: GameState): void {
  games.set(game.id, game);
}

export function getGame(id: string): GameState | undefined {
  return games.get(id);
}

export function createGameId(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function listGames(): Pick<GameState, "id" | "status">[] {
  return Array.from(games.values()).map((g) => ({
    id: g.id,
    status: g.status,
  }));
}

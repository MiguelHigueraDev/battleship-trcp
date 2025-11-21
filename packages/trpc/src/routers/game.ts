import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import {
  createNewGame,
  joinGame as joinGameLogic,
  setPlayerReady,
  applyShot,
  DEFAULT_SHIPS,
  PlayerId,
  type GameState,
  type Coord,
} from "@miguelhigueradev/game-logic";
import { saveGame, getGame, createGameId, listGames } from "../store";

const playerIdSchema = z.enum([PlayerId.PLAYER_1, PlayerId.PLAYER_2]);

export const gameRouter = router({
  listGames: publicProcedure.query(() => {
    return listGames();
  }),

  createGame: publicProcedure.mutation(() => {
    const id = createGameId();
    const game = createNewGame(id);
    saveGame(game);

    return {
      gameId: id,
      playerId: PlayerId.PLAYER_1,
    };
  }),

  joinGame: publicProcedure
    .input(z.object({ gameId: z.string() }))
    .mutation(({ input }) => {
      const existing = getGame(input.gameId);
      if (!existing) {
        throw new Error("Game not found");
      }

      const updated = joinGameLogic(existing);
      saveGame(updated);
      return {
        gameId: updated.id,
        playerId: PlayerId.PLAYER_2,
      };
    }),

  markReady: publicProcedure
    .input(
      z.object({
        gameId: z.string(),
        playerId: playerIdSchema,
      })
    )
    .mutation(({ input }) => {
      const game = getRequiredGame(input.gameId);
      const updated = setPlayerReady(game, input.playerId);
      saveGame(updated);
      return updated;
    }),

  fire: publicProcedure
    .input(
      z.object({
        gameId: z.string(),
        playerId: playerIdSchema,
        target: z.object({
          x: z.number().int().min(0).max(9),
          y: z.number().int().min(0).max(9),
        }),
      })
    )
    .mutation(({ input }) => {
      const game = getRequiredGame(input.gameId);
      const updated = applyShot(
        game,
        input.playerId as PlayerId,
        input.target as Coord
      );
      saveGame(updated);
      return updated;
    }),

  getState: publicProcedure
    .input(
      z.object({
        gameId: z.string(),
      })
    )
    .query(({ input }) => {
      const game = getRequiredGame(input.gameId);
      return game;
    }),
});

function getRequiredGame(gameId: string): GameState {
  const game = getGame(gameId);
  if (!game) {
    throw new Error("Game not found");
  }
  return game;
}

import { router } from "./trpc";
import { gameRouter } from "./routers/game";

export const appRouter = router({
  game: gameRouter,
});

export type AppRouter = typeof appRouter;

export * from "./context";
export * from "./trpc";

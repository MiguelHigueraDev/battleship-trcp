import { createEmptyBoard } from "./board";
import {
  PlayerId,
  GameState,
  GameStatus,
  PlayerState,
  ShipDefinition,
  Coord,
  CellStatus,
} from "./types";

export { DEFAULT_SHIPS } from "./types";

export function createNewGame(id: string): GameState {
  const player1: PlayerState = {
    id: PlayerId.PLAYER_1,
    board: createEmptyBoard(),
    ships: [],
    ready: false,
  };

  return {
    id,
    players: { player1 },
    currentTurn: PlayerId.PLAYER_1,
    status: GameStatus.WAITING_FOR_OPPONENT,
  };
}

export function canJoinGame(game: GameState): boolean {
  return !game.players.player2;
}

export function joinGame(game: GameState): GameState {
  if (!canJoinGame(game)) {
    throw new Error("Game already has two players");
  }

  const player2: PlayerState = {
    id: PlayerId.PLAYER_2,
    board: createEmptyBoard(),
    ships: [],
    ready: false,
  };

  return {
    ...game,
    players: {
      ...game.players,
      player2,
    },
    status: GameStatus.PLACING_SHIPS,
  };
}

export function setPlayerReady(game: GameState, playerId: PlayerId): GameState {
  const playerKey = playerId;
  const player = game.players[playerKey];

  if (!player) throw new Error("Player not in game");

  const updatedPlayer = { ...player, ready: true };

  const players = {
    ...game.players,
    [playerKey]: updatedPlayer,
  } as GameState["players"];

  let status = game.status;
  if (players.player1.ready && players.player2?.ready) {
    status = GameStatus.IN_PROGRESS;
  }

  return { ...game, players, status };
}

export function allShipsPlaced(
  player: PlayerState,
  ships: ShipDefinition[]
): boolean {
  return player.ships.length === ships.length;
}

export function applyShot(
  game: GameState,
  playerId: PlayerId,
  target: Coord
): GameState {
  if (game.status !== GameStatus.IN_PROGRESS) {
    throw new Error("Game not in progress");
  }

  if (game.currentTurn !== playerId) {
    throw new Error("Not your turn");
  }

  const opponentId: PlayerId =
    playerId === PlayerId.PLAYER_1 ? PlayerId.PLAYER_2 : PlayerId.PLAYER_1;
  const opponent = game.players[opponentId];
  if (!opponent) throw new Error("Opponent not present");

  const { x, y } = target;
  if (x < 0 || x >= 10 || y < 0 || y >= 10) {
    throw new Error("Invalid coordinates");
  }

  const boardCopy = opponent.board.map((row) =>
    row.map((cell) => ({ ...cell }))
  );
  const cell = boardCopy[y][x];

  if (cell.status === CellStatus.HIT || cell.status === CellStatus.MISS) {
    throw new Error("Cell already targeted");
  }

  if (cell.status === CellStatus.SHIP) {
    cell.status = CellStatus.HIT;
  } else if (cell.status === CellStatus.EMPTY) {
    cell.status = CellStatus.MISS;
  }

  const updatedOpponent: typeof opponent = {
    ...opponent,
    board: boardCopy,
  };

  const players: GameState["players"] = {
    ...game.players,
    [opponentId]: updatedOpponent,
  };

  // TODO: mark ships sunk + detect winner (keep it simple for starter)
  let status = game.status;
  let winner: GameState["winner"] = game.winner;

  // swap turn
  const currentTurn: PlayerId = opponentId;

  return { ...game, players, currentTurn, status, winner };
}

export type Coord = {
  x: number; // 0-9
  y: number; // 0-9
};

export enum CellStatus {
  EMPTY = "empty",
  SHIP = "ship",
  HIT = "hit",
  MISS = "miss",
}

export type BoardCell = {
  status: CellStatus;
  shipId?: string;
};

export type Board = BoardCell[][]; // 10x10

export type ShipDefinition = {
  id: string;
  size: number;
};

export type PlacedShip = {
  id: string;
  coords: Coord[];
  sunk: boolean;
};

export const DEFAULT_SHIPS: ShipDefinition[] = [
  { id: "carrier", size: 5 },
  { id: "battleship", size: 4 },
  { id: "cruiser", size: 3 },
  { id: "destroyer", size: 2 },
  { id: "submarine", size: 1 },
];

export enum PlayerId {
  PLAYER_1 = "player1",
  PLAYER_2 = "player2",
}

export type PlayerState = {
  id: PlayerId;
  board: Board;
  ships: PlacedShip[];
  ready: boolean;
};

export enum GameStatus {
  WAITING_FOR_OPPONENT = "waiting-for-opponent",
  PLACING_SHIPS = "placing-ships",
  IN_PROGRESS = "in-progress",
  FINISHED = "finished",
}

export type GameState = {
  id: string;
  players: {
    player1: PlayerState;
    player2?: PlayerState;
  };
  currentTurn: PlayerId;
  status: GameStatus;
  winner?: PlayerId;
};

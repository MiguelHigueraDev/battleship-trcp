import type { Board, Coord, ShipDefinition, PlacedShip } from "./types";
import { CellStatus } from "./types";

export const BOARD_SIZE = 10;

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({
      status: CellStatus.EMPTY,
    }))
  );
}

export function isWithinBounds({ x, y }: Coord): boolean {
  return x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE;
}

export function getShipCoords(
  start: Coord,
  size: number,
  direction: "horizontal" | "vertical"
): Coord[] {
  const coords: Coord[] = [];
  for (let i = 0; i < size; i++) {
    coords.push(
      direction === "horizontal"
        ? { x: start.x + i, y: start.y }
        : { x: start.x, y: start.y + i }
    );
  }
  return coords;
}

export function canPlaceShip(
  board: Board,
  ship: ShipDefinition,
  start: Coord,
  direction: "horizontal" | "vertical"
): boolean {
  const coords = getShipCoords(start, ship.size, direction);

  if (!coords.every(isWithinBounds)) return false;

  // no overlap
  for (const { x, y } of coords) {
    if (board[y][x].status === "ship") return false;
  }
  return true;
}

export function placeShipOnBoard(
  board: Board,
  ship: ShipDefinition,
  start: Coord,
  direction: "horizontal" | "vertical"
): { board: Board; placed: PlacedShip } {
  const coords = getShipCoords(start, ship.size, direction);

  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));

  for (const { x, y } of coords) {
    newBoard[y][x].status = CellStatus.SHIP;
    newBoard[y][x].shipId = ship.id;
  }

  const placed: PlacedShip = {
    id: ship.id,
    coords,
    sunk: false,
  };

  return { board: newBoard, placed };
}

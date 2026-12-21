/** Pixel geometry for a size x size board drawn `px` wide. */
export interface BoardGeometry {
  size: number;
  px: number;
  cell: number;
  /** Top-left corner of cell i. */
  origin: (i: number) => { x: number; y: number };
  /** Centre of cell i. */
  center: (i: number) => { x: number; y: number };
  /** Cell index under a point, or -1 outside the board. */
  cellAt: (x: number, y: number) => number;
}

export function boardGeometry(size: number, px: number): BoardGeometry {
  const cell = px / size;
  return {
    size,
    px,
    cell,
    origin: (i) => ({ x: (i % size) * cell, y: Math.floor(i / size) * cell }),
    center: (i) => ({ x: ((i % size) + 0.5) * cell, y: (Math.floor(i / size) + 0.5) * cell }),
    cellAt: (x, y) => {
      if (x < 0 || y < 0 || x >= px || y >= px) return -1;
      return Math.floor(y / cell) * size + Math.floor(x / cell);
    },
  };
}

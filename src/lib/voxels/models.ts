import { me } from "@/content/site";
import type { Accent } from "@/content/site";
import type { VoxelModel } from "./types";

/*
 * Every object in the room as data. Layers are Y (bottom first), rows are Z
 * (back first), characters are X. See types.ts. Sizes are quoted as x * y * z.
 */

/** Desk, 14 * 6 * 6: posts on the left, a two-drawer unit on the right, lavender desk mat on top. */
export const DESK: VoxelModel = [
  // y0..y4: legs and the drawer unit (x 10..13)
  ...Array.from({ length: 5 }, (_, y) => {
    const front = ["NNNN", "nddn", "NNNN", "nddn", "nnnn"][y];
    const side = y === 0 ? "NNNN" : "nnnn";
    return [
      `N........N${side}`,
      `..........${side}`,
      `..........${side}`,
      `..........${side}`,
      `..........${side}`,
      `N........N${front}`,
    ];
  }),
  // y5: top
  [
    "nnnnnnnnnnnnnn",
    "nnnnnnnnnnnnnn",
    "nnnnnnnnnnnnnn",
    "nnnnllllllllln",
    "nnnnllllllllln",
    "nnnnllllllllln",
  ],
];

/** Monitor, 9 * 8 * 2. The front row of the screen area is open: the live screen plane sits in the recess. */
export const MONITOR: VoxelModel = [
  ["..ddddd..", "..ddddd.."],
  ["....d....", "........."],
  ["lllllllll", "LLLLLLLPL"],
  ["lkkkkkkkl", "l.......l"],
  ["lkkkkkkkl", "l.......l"],
  ["lkkkkkkkl", "l.......l"],
  ["lkkkkkkkl", "l.......l"],
  ["lllllllll", "lllllllll"],
];
/** Where the screen plane goes, in monitor-local units. */
export const MONITOR_SCREEN = { x: 1, y: 3, w: 7, h: 4, z: 1.02 };

export const KEYBOARD: VoxelModel = [["wmwmwmw", "wwwwwww"]];
export const MOUSE: VoxelModel = [["p", "P"]];

/** Pink mug, 3 * 3 * 2 (handle on +x). The steam is animated separately. */
export const MUG: VoxelModel = [
  ["pp.", "ppP"],
  ["pp.", "ppP"],
  ["NN.", "NN."],
];

/** Office chair, 4 * 8 * 4. Backrest on the +z side, facing the desk. */
export const CHAIR: VoxelModel = [
  ["d..d", ".dd.", ".dd.", "d..d"],
  ["....", ".dd.", ".dd.", "...."],
  ["....", ".dd.", ".dd.", "...."],
  ["pppp", "pppp", "pppp", "pppp"],
  ["....", "P..P", "P..P", "pppp"],
  ["....", "....", "....", "pppp"],
  ["....", "....", "....", "pppp"],
  ["....", "....", "....", "PPPP"],
];

/** Desk lamp, 3 * 7 * 3. The bulb is a separate emissive mesh under the shade. */
export const LAMP: VoxelModel = [
  ["ddd", "ddd", "ddd"],
  ["...", ".d.", "..."],
  ["...", ".d.", "..."],
  ["...", ".d.", "..."],
  ["...", "...", "..."],
  ["ppp", "ppp", "ppp"],
  ["...", ".P.", "..."],
];
export const LAMP_BULB = { x: 1.5, y: 4.5, z: 1.5 };

/** PC tower, 3 * 8 * 5. The +x face is a glass side panel with fans and a GPU. The light strip is a separate mesh. */
export const PC: VoxelModel = (() => {
  const art: Record<number, [string, string, string]> = {
    6: ["S", "s", "S"],
    5: ["s", "k", "s"],
    4: ["S", "s", "S"],
    3: ["k", "k", "k"],
    2: ["l", "l", "l"],
    1: ["L", "p", "L"],
  };
  const vents = ["ddd", "ddd", "dkd", "ddd", "dkd", "ddd", "dkd", "ddd"];
  const layers: VoxelModel = [];
  for (let y = 0; y < 8; y++) {
    if (y === 0 || y === 7) {
      layers.push(Array(5).fill("ddd"));
      continue;
    }
    const a = art[y];
    layers.push(["ddd", `dd${a[0]}`, `dd${a[1]}`, `dd${a[2]}`, vents[y]]);
  }
  return layers;
})();
/** Light strip in PC-local units: centre x, y range, z of the front face. */
export const PC_STRIP = { x: 0.55, y0: 1.5, y1: 6.5, z: 5 };

/** Wall clock, 1 * 5 * 5 (face toward +x). The hands are separate meshes. */
export const CLOCK: VoxelModel = [
  [".kkk."],
  ["kwwwk"],
  ["kwwwk"],
  ["kwwwk"],
  [".kPk."],
];
/** Clock centre in clock-local units (x is just in front of the face plane). */
export const CLOCK_CENTRE = { x: 1.05, y: 2.5, z: 2.5 };

/** One game on the shelf, 3 * h * 2, spine on +x. */
function book(deep: string, light: string, height: number): VoxelModel {
  const layers: VoxelModel = [];
  for (let y = 0; y < height; y++) {
    const top = y === height - 1;
    const label = y === height - 3 || y === height - 2;
    const spineA = label ? "w" : deep;
    const spineB = label ? "w" : top || y === 0 ? light : deep;
    layers.push([`${deep}${deep}${spineA}`, `${light}${deep}${spineB}`]);
  }
  return layers;
}

const GAME_COLOURS: Record<Accent, [string, string]> = {
  sky: ["S", "s"],
  matcha: ["G", "g"],
  lavender: ["L", "l"],
  pink: ["P", "p"],
  butter: ["N", "b"],
};

/** Shelf board with brackets, 3 * 2 * 12. Games and the helmet are stamped on top (room.ts). */
export const SHELF: VoxelModel = [
  [
    "...",
    "NN.",
    "...",
    "...",
    "...",
    "...",
    "...",
    "...",
    "...",
    "...",
    "NN.",
    "...",
  ],
  Array(12).fill("nnn"),
];

/** The four spines, colours from me.games.shelf. Each is 3 * h * 2. */
export const GAMES: { title: string; model: VoxelModel }[] = me.games.shelf.map(
  (g, i) => {
    const [deep, light] = GAME_COLOURS[g.accent];
    return { title: g.title, model: book(deep, light, i % 2 === 0 ? 5 : 4) };
  },
);

/** Riding helmet, 3 * 4 * 4: lavender shell, pink top stripe, dark visor on +x. */
export const HELMET: VoxelModel = [
  ["...", "LLL", "LLL", "..."],
  ["LLL", "LLk", "LLk", "LLL"],
  ["LLL", "LLk", "LLk", "LLL"],
  ["...", "Lpp", "Lpp", "..."],
];

/** Windowsill and microgreens tray (5 * 1 * 3), and the four growth stages (5 * h * 3). */
export const SILL: VoxelModel = [["wwwwww", "wwwwww", "wwwwww"]];
export const TRAY: VoxelModel = [["nnnnn", "nNNNn", "nnnnn"]];

const NONE = ".....";
export const PLANT_STAGES: VoxelModel[] = [
  // 0: a seed
  [[NONE, ".N.N.", NONE]],
  // 1: a sprout
  [
    [NONE, ".GGG.", NONE],
    [NONE, ".g.g.", NONE],
  ],
  // 2: leafy
  [
    [NONE, ".GGG.", NONE],
    [NONE, ".GGG.", NONE],
    [".g.g.", "ggggg", ".g.g."],
  ],
  // 3: blooming
  [
    [NONE, ".GGG.", NONE],
    [NONE, ".GGG.", NONE],
    [".g.g.", "ggggg", ".g.g."],
    [NONE, ".pPp.", NONE],
  ],
];

/** Cloud: instances as (x, y, width) in cloud-local units. */
export const CLOUD: [number, number, number][] = [
  [0, 0, 3],
  [0.5, 1, 2],
];

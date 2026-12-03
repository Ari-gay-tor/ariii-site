/**
 * A voxel model is an array of Y layers (bottom first). Each layer is an array
 * of row strings (row 0 is the back, smallest z), one character per voxel
 * (column 0 is the smallest x). "." and " " are empty. Characters come from
 * VOXEL_PALETTE.
 */
export type VoxelModel = string[][];

export type ObjectId =
  "monitor" | "plant" | "lamp" | "shelf" | "helmet" | "pc" | "clock" | "room";

/** Objects with a hit box and a tooltip. All but the clock also have a click action. */
export type HotspotId = Exclude<ObjectId, "room">;

export type Voxel = {
  x: number;
  y: number;
  z: number;
  ch: string;
  obj: ObjectId;
};

export type Box = {
  min: [number, number, number];
  max: [number, number, number];
};

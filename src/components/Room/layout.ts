import type { RoomPhoto, RoomSpot } from "@/content/room";

/** The illustration's coordinate space. Photos are positioned in the same units, as percentages. */
export const VB = { w: 1000, h: 640 } as const;

export type Deco = "tape-blush" | "tape-mint" | "tape-apricot" | "pin-blush" | "pin-peri" | "none";

export type Slot = {
  id: string;
  spot: RoomSpot;
  /** Centre, in viewBox units. */
  x: number;
  y: number;
  /** Width, in viewBox units. */
  w: number;
  tilt: number;
  /** Width / height of the photo area (the photo is cropped to fit; the lightbox shows it whole). */
  aspect: number;
  variant: "polaroid" | "screen";
  deco: Deco;
};

export const SLOTS: readonly Slot[] = [
  { id: "board-1", spot: "board", x: 372, y: 158, w: 80, tilt: -4, aspect: 0.95, variant: "polaroid", deco: "tape-blush" },
  { id: "board-2", spot: "board", x: 460, y: 152, w: 80, tilt: 3, aspect: 0.95, variant: "polaroid", deco: "pin-peri" },
  { id: "board-3", spot: "board", x: 548, y: 160, w: 80, tilt: -2, aspect: 0.95, variant: "polaroid", deco: "tape-mint" },
  { id: "board-4", spot: "board", x: 333, y: 110, w: 54, tilt: 6, aspect: 0.95, variant: "polaroid", deco: "pin-blush" },
  { id: "board-5", spot: "board", x: 590, y: 108, w: 54, tilt: -5, aspect: 0.95, variant: "polaroid", deco: "tape-apricot" },
  { id: "desk", spot: "desk", x: 505, y: 316.5, w: 190, tilt: 0, aspect: 16 / 9, variant: "screen", deco: "none" },
  { id: "sill", spot: "sill", x: 218, y: 261, w: 62, tilt: 5, aspect: 0.95, variant: "polaroid", deco: "none" },
  { id: "bed", spot: "bed", x: 845, y: 288, w: 104, tilt: -2, aspect: 1.6, variant: "polaroid", deco: "pin-blush" },
];

export type Placement = { index: number; slotId: string };

/**
 * Give every photo a slot. Named spots (desk, sill, bed) go first; a photo whose spot is
 * taken, or that asks for the board, takes the next free corkboard slot. Whatever does not
 * fit is returned as `overflow` (indexes into `photos`), shown in the strip under the room.
 */
export function placePhotos(photos: readonly RoomPhoto[]): { placements: Placement[]; overflow: number[] } {
  const placements: Placement[] = [];
  const taken = new Set<string>();
  const leftover: number[] = [];

  photos.forEach((p, index) => {
    const slot = p.spot === "board" ? undefined : SLOTS.find((s) => s.spot === p.spot);
    if (slot && !taken.has(slot.id)) {
      taken.add(slot.id);
      placements.push({ index, slotId: slot.id });
    } else {
      leftover.push(index);
    }
  });

  const overflow: number[] = [];
  const board = SLOTS.filter((s) => s.spot === "board");
  for (const index of leftover) {
    const slot = board.find((s) => !taken.has(s.id));
    if (slot) {
      taken.add(slot.id);
      placements.push({ index, slotId: slot.id });
    } else {
      overflow.push(index);
    }
  }
  return { placements, overflow };
}

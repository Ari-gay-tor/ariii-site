/*
 * The room: every photo shown in the illustrated room lives here, and only here.
 *
 * To add a photo: drop the file in `public/room/` (no EXIF, no faces) and add one line below.
 * `spot` picks a place in the room: "desk" (the monitor), "sill" (the windowsill), "bed" (the
 * frame above the bed) or "board" (the corkboard). A spot only holds one photo, so any
 * photo whose spot is already taken lands on the corkboard. Past the corkboard's slots,
 * extra photos show up in a small strip under the room.
 *
 * Copy rules: lowercase, no first person, describe what the picture shows, invent nothing.
 */

export type RoomSpot = "board" | "desk" | "sill" | "bed";

export type RoomPhoto = {
  /** Path under /public, e.g. "/room/lake.jpg". */
  src: string;
  /** Intrinsic pixel size (reserves the aspect ratio). */
  width: number;
  height: number;
  /** Plain description for screen readers. */
  alt: string;
  /** Short lowercase caption. */
  caption: string;
  spot: RoomSpot;
  /** Optional tilt in degrees, overriding the spot's default. */
  tilt?: number;
};

export const roomPhotos: readonly RoomPhoto[] = [
  { src: "/room/plane-sky.jpg", width: 746, height: 994, alt: "Blue sky above a layer of clouds seen from a plane window, with an orange glow on the horizon.", caption: "somewhere above the clouds", spot: "board" },
  { src: "/room/pink-sunset.jpg", width: 746, height: 994, alt: "A hazy pink sky over a city flyover at sunset.", caption: "pink sky over the flyover", spot: "board" },
  { src: "/room/lake.jpg", width: 1320, height: 994, alt: "A calm lake with green hills behind it under an overcast sky.", caption: "a lake and some hills", spot: "board" },
  { src: "/room/pc-inside.jpg", width: 1400, height: 788, alt: "Inside a white PC case: an ASUS GeForce RTX graphics card, a liquid cooler and white fans.", caption: "the pc, inside", spot: "desk" },
  { src: "/room/microgreens-tray.jpg", width: 1320, height: 994, alt: "A black tray full of leafy green microgreens with pink stems.", caption: "microgreens, nearly ready", spot: "sill" },
  { src: "/room/cat-laptop.jpg", width: 1400, height: 787, alt: "A white cat loafing on a bed next to an open laptop.", caption: "cat, laptop, nap", spot: "bed" },
  { src: "/room/kittens.jpg", width: 1320, height: 994, alt: "Four kittens curled up together, sleeping in the shade.", caption: "kitten pile", spot: "board" },
];

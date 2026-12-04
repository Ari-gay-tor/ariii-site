import { roomPhotos } from "@/content/room";
import { me } from "@/content/site";
import { SectionHead } from "@/components/SectionHead/SectionHead";
import { placePhotos } from "./layout";
import { RoomArt } from "./RoomArt";
import { RoomStage } from "./RoomStage";
import styles from "./Room.module.css";

const SPINE_HEIGHTS = [86, 98, 82, 92] as const;

/** The game shelf: soft book spines, text from site.ts. Positioned over the illustrated shelf. */
function GameShelf() {
  return (
    <div className={styles.shelf}>
      <ul role="list" className={styles.spines} aria-label="Favourite games">
        {me.games.shelf.map((g, i) => (
          <li
            key={g.title}
            className={styles.spine}
            data-accent={g.accent}
            style={{ height: `${SPINE_HEIGHTS[i % SPINE_HEIGHTS.length]}%` }}
          >
            <span>{g.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "The room": an illustrated cut-away room that shows off the camera roll. */
export function Room() {
  const { placements, overflow } = placePhotos(roomPhotos);
  return (
    <section id="room" className={`container ${styles.section}`} aria-labelledby="room-title">
      <SectionHead
        id="room-title"
        eyebrow="come in"
        title={
          <>
            The <em>room</em>
          </>
        }
        lede="Little peeks from the camera roll."
      />
      <RoomStage
        photos={roomPhotos}
        placements={placements}
        overflow={overflow}
        art={
          <>
            <RoomArt />
            <GameShelf />
          </>
        }
      />
    </section>
  );
}

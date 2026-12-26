import { GLAZES, TOPIC_ORDER, TOPIC_STYLES } from "@/components/shared/topicStyle";
import { PATHS } from "@/components/ui/Icon";
import { CROSS, GRID, PIECES, PITCH, STAR, scatter, toPath } from "@/lib/zellige";

const HALF = (GRID * PITCH) / 2 + 2;
const STAR_PATH = toPath(STAR);
const CROSS_PATH = toPath(CROSS);
const ICON = 17;
const SCATTER = 46;
/** Honey would vanish on a honey ground: these stars take the opposite of the ground, in both themes. */
const ACCENT = { fill: "var(--star)", icon: "var(--star-icon)" };

/**
 * Sixteen topics, sixteen stars, one panel. Each piece slides in from its scattered place once, when
 * the page opens. This drawing is what phones, and browsers without WebGL, always show.
 */
export function MosaicPanel() {
  return (
    <svg viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`} aria-hidden="true" className="size-full overflow-visible">
      {PIECES.map(({ kind, index, x, y }, order) => {
        const topic = TOPIC_STYLES[TOPIC_ORDER[index]];
        const glaze = topic.glaze === "honey" ? ACCENT : GLAZES[topic.glaze];
        const style = {
          "--dx": `${(scatter(order) - 0.5) * SCATTER * 2}px`, "--dy": `${(scatter(order + 50) - 0.5) * SCATTER * 2}px`,
          "--turn": `${Math.round((scatter(order + 90) - 0.5) * 180)}deg`, "--delay": `${(kind === "star" ? order * 0.035 : 0.45 + index * 0.04).toFixed(2)}s`,
        } as React.CSSProperties;
        return (
          <g key={order} transform={`translate(${x} ${y})`}>
            <g className="laid" style={style}>
              {kind === "star" ? (
                <>
                  <path d={STAR_PATH} fill={glaze.fill} stroke="var(--hero)" strokeWidth="1.2" />
                  <path style={{ stroke: glaze.icon }} d={PATHS[topic.icon]} transform={`translate(${-ICON / 2} ${-ICON / 2}) scale(${ICON / 24})`} fill="none" strokeWidth="1.9" />
                </>
              ) : <path d={CROSS_PATH} fill="var(--plaster)" stroke="var(--hero)" strokeWidth="1.2" />}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

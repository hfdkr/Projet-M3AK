import { TopicIcon } from "@/components/ui/Icon";
import { CUTS, GLAZES, topicStyle } from "./topicStyle";

const SIZES = { sm: { box: "size-9", icon: "size-4.5" }, md: { box: "size-12", icon: "size-5.5" }, lg: { box: "size-18", icon: "size-8" } };

/** Decorative: the name of the topic is always written next to it. */
export function TopicTile({ slug, icon, size = "md", className = "" }: { slug: string; icon: string; size?: keyof typeof SIZES; className?: string }) {
  const { cut, glaze } = topicStyle(slug);
  const { box, icon: iconSize } = SIZES[size];
  return (
    <span aria-hidden="true" className={`relative inline-grid shrink-0 place-items-center ${box} ${className}`} style={{ color: GLAZES[glaze].icon }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full"><path d={CUTS[cut]} fill={GLAZES[glaze].fill} /></svg>
      <span className="relative"><TopicIcon name={icon} className={iconSize} /></span>
    </span>
  );
}

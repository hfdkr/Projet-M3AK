import type { IconName } from "@/components/ui/Icon";

/** Each topic is a piece of the mosaic: its own cut and its own glaze. */
export const GLAZES = {
  cobalt: { fill: "var(--cobalt)", hex: "#1d3fbb", icon: "#ffffff" },
  green: { fill: "var(--green)", hex: "#0b7a5a", icon: "#ffffff" },
  honey: { fill: "var(--honey)", hex: "#f6b71c", icon: "#14213a" },
  turquoise: { fill: "var(--turquoise)", hex: "#48b9b4", icon: "#14213a" },
  brick: { fill: "var(--brick)", hex: "#b4452c", icon: "#ffffff" },
  ink: { fill: "var(--night)", hex: "#14213a", icon: "#f6b71c" },
} as const;
export type Glaze = keyof typeof GLAZES;

export const CUTS = {
  star: "M24 2l6.44 6.44H39.56v9.12L46 24l-6.44 6.44v9.12h-9.12L24 46l-6.44-6.44H8.44v-9.12L2 24l6.44-6.44V8.44h9.12z",
  octagon: "M15.5 3.5h17l12 12v17l-12 12h-17l-12-12v-17z",
  square: "M6 6h36v36H6z",
  diamond: "M24 1l23 23-23 23L1 24z",
  tall: "M24 1l16 11v24L24 47 8 36V12z",
  wide: "M1 24L12 8h24l11 16-11 16H12z",
  notched: "M17 4h27v27L31 44H4V17z",
  twelve: "M24 1L28.6 7L35.5 4.1L36.4 11.6L43.9 12.5L41 19.4L47 24L41 28.6L43.9 35.5L36.4 36.4L35.5 43.9L28.6 41L24 47L19.4 41L12.5 43.9L11.6 36.4L4.1 35.5L7 28.6L1 24L7 19.4L4.1 12.5L11.6 11.6L12.5 4.1L19.4 7z",
} as const;

type TopicStyle = { icon: IconName; cut: keyof typeof CUTS; glaze: Glaze };
export const TOPIC_STYLES: Record<string, TopicStyle> = {
  health: { icon: "health", cut: "star", glaze: "green" },
  education: { icon: "education", cut: "octagon", glaze: "cobalt" },
  employment: { icon: "employment", cut: "square", glaze: "honey" },
  housing: { icon: "housing", cut: "tall", glaze: "brick" },
  "civil-registry": { icon: "registry", cut: "notched", glaze: "turquoise" },
  "identity-travel": { icon: "identity", cut: "wide", glaze: "cobalt" },
  "social-support": { icon: "support", cut: "twelve", glaze: "honey" },
  "driving-transport": { icon: "transport", cut: "octagon", glaze: "green" },
  "taxes-payments": { icon: "taxes", cut: "tall", glaze: "cobalt" },
  "bills-payments": { icon: "bills", cut: "square", glaze: "turquoise" },
  business: { icon: "business", cut: "star", glaze: "brick" },
  "legal-rights": { icon: "justice", cut: "diamond", glaze: "green" },
  "family-community": { icon: "family", cut: "twelve", glaze: "turquoise" },
  "public-administration": { icon: "administration", cut: "wide", glaze: "brick" },
  youth: { icon: "youth", cut: "star", glaze: "honey" },
  "professional-development": { icon: "skills", cut: "notched", glaze: "cobalt" },
};
export const TOPIC_ORDER = Object.keys(TOPIC_STYLES);

const CUT_NAMES = Object.keys(CUTS) as (keyof typeof CUTS)[];
const GLAZE_NAMES: Glaze[] = ["cobalt", "green", "honey", "turquoise", "brick"];
/** Topics that administrators add later get a stable style of their own. */
export function topicStyle(slug: string): Omit<TopicStyle, "icon"> {
  const sum = [...slug].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return TOPIC_STYLES[slug] ?? { cut: CUT_NAMES[sum % CUT_NAMES.length], glaze: GLAZE_NAMES[sum % GLAZE_NAMES.length] };
}

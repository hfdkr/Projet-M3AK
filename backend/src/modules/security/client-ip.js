import { isIPv6 } from "node:net";

const V4_MAPPED = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i;

/**
 * `req.ip` honours X-Forwarded-For only for the number of proxies set in TRUST_PROXY, so a
 * client cannot choose its own address. IPv6 is grouped by /64: a single subscriber
 * controls the whole range and could otherwise change address for every request.
 */
export function clientIp(req) {
  const ip = (req.ip ?? "unknown").replace(V4_MAPPED, "$1");
  if (!isIPv6(ip)) return ip;
  const [head, tail] = ip.split("%")[0].split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return `${groups.slice(0, 4).map((group) => (parseInt(group, 16) || 0).toString(16)).join(":")}::/64`;
}

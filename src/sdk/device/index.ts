import { UAParser } from "ua-parser-js";

export function getDevice(request: Request) {
  const ua = request.headers.get("user-agent") || "";

  const parser = new UAParser(ua);
  return parser.getDevice();
}

export function isMobile(request: Request) {
  const device = getDevice(request);
  return device.type === "mobile" || device.type === "tablet";
}

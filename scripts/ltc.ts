import { RectAreaLightTexturesLib } from "three/examples/jsm/lights/RectAreaLightTexturesLib.js";

/** three.js's LTC tables as one buffer of half floats: table 1, then table 2. */
export function ltcBinary(): Buffer {
  RectAreaLightTexturesLib.init();
  // The typings omit the tables init() creates.
  const lib = RectAreaLightTexturesLib as unknown as Record<
    "LTC_HALF_1" | "LTC_HALF_2",
    { image: { data: Uint16Array } }
  >;
  const one = lib.LTC_HALF_1.image.data;
  const two = lib.LTC_HALF_2.image.data;
  return Buffer.concat([
    Buffer.from(one.buffer, one.byteOffset, one.byteLength),
    Buffer.from(two.buffer, two.byteOffset, two.byteLength),
  ]);
}

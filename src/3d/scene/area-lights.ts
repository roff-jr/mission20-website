import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  FloatType,
  HalfFloatType,
  LinearFilter,
  NearestFilter,
  RGBAFormat,
  UniformsLib,
  UVMapping,
} from "three";

/**
 * Area lights (the opening and the pendant) need two 64 × 64 lookup tables.
 * three.js ships them as 315 KB of numbers in JavaScript
 * (RectAreaLightTexturesLib); here the same tables are a 64 KB binary of half
 * floats, fetched with the scene (public/room/ltc.bin, written by
 * `npm run generate:ltc` and checked against three's own tables in tests).
 */
export const LTC_URL = "/room/ltc.bin";
export const LTC_SIZE = 64;
const TEXELS = LTC_SIZE * LTC_SIZE * 4;

let loading: Promise<void> | null = null;

function table(data: Float32Array | Uint16Array, type: typeof FloatType | typeof HalfFloatType) {
  const t = new DataTexture(
    data,
    LTC_SIZE,
    LTC_SIZE,
    RGBAFormat,
    type,
    UVMapping,
    ClampToEdgeWrapping,
    ClampToEdgeWrapping,
    LinearFilter,
    NearestFilter,
    1,
  );
  t.needsUpdate = true;
  return t;
}

/** Installs the tables the renderer reads for RectAreaLight. Safe to call more than once. */
export function loadAreaLightTables(): Promise<void> {
  loading ??= fetch(LTC_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Area light tables: ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buffer) => {
      const half1 = new Uint16Array(buffer, 0, TEXELS);
      const half2 = new Uint16Array(buffer, TEXELS * 2, TEXELS);
      const lib = UniformsLib as typeof UniformsLib & Record<string, DataTexture>;
      lib.LTC_HALF_1 = table(half1, HalfFloatType);
      lib.LTC_HALF_2 = table(half2, HalfFloatType);
      lib.LTC_FLOAT_1 = table(Float32Array.from(half1, DataUtils.fromHalfFloat), FloatType);
      lib.LTC_FLOAT_2 = table(Float32Array.from(half2, DataUtils.fromHalfFloat), FloatType);
    })
    .catch((e) => {
      loading = null;
      throw e;
    });
  return loading;
}

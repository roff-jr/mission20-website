import {
  BoxGeometry,
  DirectionalLight,
  type Euler,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  Object3D,
  PlaneGeometry,
  RectAreaLight,
  type BufferGeometry,
  type WebGLRenderer,
  Vector3,
} from "three";
import type { Journey } from "@/stores/journey";
import { lightingAt, type Lighting } from "../lighting";
import { CABINET, EYE_HEIGHT, FIGURE_PLACES, PENDANT, ROOM, TABLE } from "../room";
import { coverFraming, mixShots, shots } from "../shots";
import { drawDisplay } from "./display";
import { figureGeometry } from "./geometry";
import { createRoomMaterials } from "./materials";
import { ShiftCamera } from "./ShiftCamera";

const { width: W, height: H, depth: D, behind: B, wallThickness: T } = ROOM;
const PI = Math.PI;
const CORNER = 0.55;

type Vec3 = readonly [number, number, number];

/** Plane orientations (Euler angles): flat on the floor with the texture's v running from a given wall, or upright. */
const FLAT: Vec3 = [-PI / 2, 0, 0];
const FLAT_FROM_LEFT: Vec3 = [-PI / 2, 0, -PI / 2];
const FLAT_FROM_RIGHT: Vec3 = [-PI / 2, 0, PI / 2];
const FLAT_FROM_FAR: Vec3 = [-PI / 2, 0, PI];
const FACING_RIGHT: Vec3 = [0, PI / 2, 0];
const FACING_LEFT: Vec3 = [0, -PI / 2, 0];

function place(
  parent: Object3D,
  geometry: BufferGeometry,
  material: Material,
  o: { at?: Vec3; rotate?: Vec3; scale?: Vec3; cast?: boolean; receive?: boolean } = {},
) {
  const m = new Mesh(geometry, material);
  if (o.at) m.position.set(...o.at);
  if (o.rotate) (m.rotation as Euler).set(...o.rotate);
  if (o.scale) m.scale.set(...o.scale);
  m.castShadow = !!o.cast;
  m.receiveShadow = !!o.receive;
  parent.add(m);
  return m;
}

/**
 * The planning room as a plain three.js scene graph, built from code (no
 * model files). React mounts it; the journey drives it through `apply`.
 */
export class RoomRig {
  readonly root = new Group();
  readonly camera = new ShiftCamera(40, 16 / 9, 0.1, 400);
  private readonly m = createRoomMaterials();
  private readonly geo = { box: new BoxGeometry(1, 1, 1), plane: new PlaneGeometry(1, 1), figure: figureGeometry() };
  private readonly keyTarget = new Object3D();
  private readonly fill = new HemisphereLight();
  private readonly key = new DirectionalLight();
  private readonly openingLight = new RectAreaLight(0xffffff, 1, 0.4, H);
  private readonly pendantLight = new RectAreaLight(0xffffff, 1, PENDANT.width * 0.8, PENDANT.length * 0.96);
  private readonly wallLeft: Mesh;
  private readonly wallRight: Mesh;
  private readonly cornerLeft: Mesh;
  private readonly cornerRight: Mesh;
  private readonly figure = new Group();
  private display = { plan: -1, contours: -1 };
  private aspect = 16 / 9;

  /** Call after loadAreaLightTables() has resolved (./area-lights.ts). */
  constructor(shadowMapSize: number) {
    const { m, root } = this;
    const { box, plane } = this.geo;
    const tableZ = (TABLE.near + TABLE.far) / 2;
    const roomZ = (B - D) / 2;
    const floorZ = (B - D - T) / 2;

    // Light
    this.keyTarget.position.set(0, 0, -9);
    root.add(this.keyTarget, this.fill, this.key, this.openingLight, this.pendantLight);
    this.key.target = this.keyTarget;
    this.key.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.025;
    this.key.shadow.radius = 3;
    Object.assign(this.key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 10, far: 75 });
    this.openingLight.position.set(0, H / 2, -D + 0.02);
    this.openingLight.rotation.set(0, PI, 0);
    this.pendantLight.position.set(TABLE.x, PENDANT.y - PENDANT.depth / 2 - 0.004, tableZ);
    this.pendantLight.rotation.set(-PI / 2, 0, 0);

    // Occluders: thick boxes outside the room that only cast shadows, so the key light enters through the opening alone.
    place(root, box, m.occluder, { at: [0, H + 0.2, floorZ], scale: [W + 1.2, 0.4, D + B + T], cast: true });
    place(root, box, m.occluder, { at: [-W / 2 - 0.2, H / 2, roomZ], scale: [0.4, H, D + B], cast: true });
    place(root, box, m.occluder, { at: [W / 2 + 0.2, H / 2, roomZ], scale: [0.4, H, D + B], cast: true });

    // Surfaces
    place(root, plane, m.floor, { at: [0, 0, floorZ], rotate: FLAT, scale: [W, D + B + T, 1], receive: true });
    place(root, plane, m.ceiling, { at: [0, H, roomZ], rotate: [PI / 2, 0, 0], scale: [W, D + B, 1], receive: true });
    place(root, plane, m.sideWall, {
      at: [-W / 2, H / 2, roomZ],
      rotate: FACING_RIGHT,
      scale: [D + B, H, 1],
      receive: true,
    });
    place(root, plane, m.sideWall, {
      at: [W / 2, H / 2, roomZ],
      rotate: FACING_LEFT,
      scale: [D + B, H, 1],
      receive: true,
    });

    // Far wall: two panels either side of the opening, sized by the lighting state.
    const panel = { at: [0, H / 2, -D - T / 2] as Vec3, scale: [1, H, T] as Vec3, cast: true, receive: true };
    this.wallLeft = place(root, box, m.farWall, panel);
    this.wallRight = place(root, box, m.farWall, panel);

    // Occlusion along the corners
    place(root, plane, m.cornerFloor, {
      at: [-W / 2 + CORNER / 2, 0.002, roomZ],
      rotate: FLAT_FROM_LEFT,
      scale: [D + B, CORNER, 1],
    });
    place(root, plane, m.cornerFloor, {
      at: [W / 2 - CORNER / 2, 0.002, roomZ],
      rotate: FLAT_FROM_RIGHT,
      scale: [D + B, CORNER, 1],
    });
    const farCorner = { at: [0, 0.002, -D + CORNER / 2] as Vec3, rotate: FLAT_FROM_FAR, scale: [1, CORNER, 1] as Vec3 };
    this.cornerLeft = place(root, plane, m.cornerFloor, farCorner);
    this.cornerRight = place(root, plane, m.cornerFloor, farCorner);
    place(root, plane, m.cornerWall, {
      at: [-W / 2 + 0.002, CORNER / 2, roomZ],
      rotate: FACING_RIGHT,
      scale: [D + B, CORNER, 1],
    });
    place(root, plane, m.cornerWall, {
      at: [W / 2 - 0.002, CORNER / 2, roomZ],
      rotate: FACING_LEFT,
      scale: [D + B, CORNER, 1],
    });

    // Beyond: the ground outside receding into haze, then the open field and its one horizon.
    place(root, plane, m.outside, { at: [0, -0.001, -D - T - 60], rotate: FLAT, scale: [420, 120, 1] });
    place(root, plane, m.beyond, { at: [0, EYE_HEIGHT, -D - T - 118], scale: [700, 360, 1] });

    this.buildTable(tableZ);
    this.buildPendant(tableZ);
    this.buildCabinet();

    // The figure: never animated, only placed.
    place(this.figure, plane, m.shadowFigure, { at: [0, 0.004, 0], rotate: FLAT, scale: [0.75, 0.55, 1] });
    place(this.figure, this.geo.figure, m.figure, { cast: true, receive: true });
    root.add(this.figure);
  }

  /** A long standing-height table on steel trestles, with a matte display set into it. No chairs. */
  private buildTable(z: number) {
    const { m } = this;
    const { box, plane } = this.geo;
    const g = new Group();
    g.position.set(TABLE.x, 0, z);
    place(g, plane, m.shadowTable, {
      at: [0, 0.003, 0],
      rotate: FLAT,
      scale: [TABLE.width + 0.7, TABLE.length + 0.6, 1],
    });
    place(g, box, m.table, {
      at: [0, TABLE.height - TABLE.top / 2, 0],
      scale: [TABLE.width, TABLE.top, TABLE.length],
      cast: true,
      receive: true,
    });
    place(g, plane, m.display, {
      at: [0, TABLE.height + 0.0015, 0],
      rotate: [-PI / 2, 0, PI / 2],
      scale: [TABLE.display.length, TABLE.display.width, 1],
      receive: true,
    });
    const postH = TABLE.height - TABLE.top;
    const px = TABLE.width / 2 - 0.1;
    for (const end of [-1, 1]) {
      const ez = end * (TABLE.length / 2 - TABLE.leg.inset);
      for (const side of [-1, 1]) {
        place(g, box, m.steel, {
          at: [side * px, postH / 2, ez],
          scale: [0.05, postH, 0.05],
          cast: true,
          receive: true,
        });
      }
      place(g, box, m.steel, { at: [0, 0.06, ez], scale: [px * 2 + 0.05, 0.04, 0.05], cast: true, receive: true });
      place(g, box, m.steel, { at: [0, postH - 0.03, ez], scale: [px * 2 + 0.05, 0.06, 0.05], cast: true });
    }
    place(g, box, m.steel, {
      at: [0, postH - 0.04, 0],
      scale: [0.05, 0.06, TABLE.length - 2 * TABLE.leg.inset],
      cast: true,
    });
    this.root.add(g);
  }

  /** A long, low linear pendant on two cables, over the table. */
  private buildPendant(z: number) {
    const { m } = this;
    const { box } = this.geo;
    const g = new Group();
    g.position.set(TABLE.x, PENDANT.y, z);
    place(g, box, m.pendant, { scale: [PENDANT.width, PENDANT.depth, PENDANT.length], cast: true });
    place(g, box, m.diffuser, {
      at: [0, -PENDANT.depth / 2 - 0.001, 0],
      scale: [PENDANT.width * 0.8, 0.002, PENDANT.length * 0.96],
    });
    for (const side of [-1, 1]) {
      place(g, box, m.pendant, {
        at: [0, (H - PENDANT.y) / 2, side * PENDANT.length * 0.36],
        scale: [0.004, H - PENDANT.y, 0.004],
      });
    }
    this.root.add(g);
  }

  /** A flat-file map cabinet against the left wall: two units, six wide drawers each. */
  private buildCabinet() {
    const { m } = this;
    const { box, plane } = this.geo;
    const g = new Group();
    g.position.set(-W / 2 + CABINET.depthIntoRoom / 2, 0, CABINET.z);
    const drawerH = (CABINET.height - CABINET.plinth - 0.03) / CABINET.drawers;
    const unit = CABINET.length / 2;
    place(g, plane, m.shadowCabinet, {
      at: [0.08, 0.003, 0],
      rotate: FLAT,
      scale: [CABINET.depthIntoRoom + 0.3, CABINET.length + 0.3, 1],
    });
    place(g, box, m.steel, {
      at: [0, CABINET.plinth / 2, 0],
      scale: [CABINET.depthIntoRoom - 0.06, CABINET.plinth, CABINET.length - 0.06],
      receive: true,
    });
    place(g, box, m.steel, {
      at: [0, CABINET.height - 0.015, 0],
      scale: [CABINET.depthIntoRoom, 0.03, CABINET.length],
      cast: true,
      receive: true,
    });
    for (const u of [-1, 1]) {
      for (let i = 0; i < CABINET.drawers; i++) {
        const y = CABINET.plinth + drawerH * (i + 0.5);
        const z = (u * unit) / 2;
        place(g, box, m.drawer, {
          at: [0, y, z],
          scale: [CABINET.depthIntoRoom, drawerH - 0.006, unit - 0.012],
          cast: true,
          receive: true,
        });
        place(g, box, m.pull, {
          at: [CABINET.depthIntoRoom / 2 + 0.001, y + drawerH * 0.22, z],
          scale: [0.004, 0.012, unit * 0.62],
        });
      }
    }
    this.root.add(g);
  }

  setAspect(aspect: number) {
    this.aspect = aspect;
  }

  /** Puts the room in the state the journey describes: its light, and the camera's shot. */
  apply(journey: Journey, renderer: WebGLRenderer) {
    const L = lightingAt(journey.light);
    this.applyLighting(L);
    renderer.toneMappingExposure = L.exposure;

    const s = mixShots(shots[journey.shot.from], shots[journey.shot.to], journey.shot.t);
    const framing = coverFraming(s, this.aspect);
    const cam = this.camera;
    cam.position.set(...s.position);
    cam.rotation.set(0, (s.yaw * PI) / 180, 0);
    cam.fov = framing.fov;
    cam.aspect = this.aspect;
    cam.shiftX = framing.shift[0];
    cam.shiftY = framing.shift[1];
    cam.updateProjectionMatrix();
    this.m.beyond.uniforms.horizonY.value = s.position[1];
  }

  private applyLighting(L: Lighting) {
    const { m } = this;

    // The opening, and everything that follows its width.
    const ow = W * L.opening;
    const panel = W / 2 + 0.6 - ow / 2;
    const panelX = ow / 2 + panel / 2;
    this.wallLeft.scale.x = this.wallRight.scale.x = panel;
    this.wallLeft.position.x = -panelX;
    this.wallRight.position.x = panelX;
    const corner = W / 2 - ow / 2;
    this.cornerLeft.scale.x = this.cornerRight.scale.x = corner;
    this.cornerLeft.position.x = -(ow / 2 + corner / 2);
    this.cornerRight.position.x = ow / 2 + corner / 2;
    this.openingLight.width = Math.max(0.01, ow);
    this.openingLight.color.setRGB(...L.opening_light.color);
    this.openingLight.intensity = L.opening_light.intensity;

    this.pendantLight.color.setRGB(...L.pendant.color);
    this.pendantLight.intensity = L.pendant.intensity;
    m.diffuser.emissive.setRGB(...L.pendant.color);
    m.diffuser.emissiveIntensity = L.pendant.intensity / 32;

    this.fill.color.setRGB(...L.fill.sky);
    this.fill.groundColor.setRGB(...L.fill.ground);
    this.fill.intensity = L.fill.intensity;

    // The key light comes from the upper right, beyond the wall. We never see its source.
    const az = (L.key.azimuth * PI) / 180;
    const el = (L.key.elevation * PI) / 180;
    const dir = new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    this.key.position.copy(this.keyTarget.position).addScaledVector(dir, 40);
    this.key.color.setRGB(...L.key.color);
    this.key.intensity = L.key.intensity;
    this.key.visible = this.key.castShadow = L.key.intensity > 0;

    m.beyond.uniforms.zenith.value.setRGB(...L.beyond.zenith);
    m.beyond.uniforms.horizon.value.setRGB(...L.beyond.horizon);
    m.beyond.uniforms.ground.value.setRGB(...L.beyond.ground);
    m.beyond.uniforms.line.value = L.beyond.line;
    m.outside.uniforms.horizon.value.setRGB(...L.beyond.horizon);
    m.outside.uniforms.ground.value.setRGB(...L.beyond.ground);

    m.display.emissiveIntensity = L.display.intensity;
    const d = this.display;
    if (Math.abs(d.plan - L.display.plan) > 0.002 || Math.abs(d.contours - L.display.contours) > 0.001) {
      drawDisplay(m.displayCanvas.getContext("2d")!, L.display.plan, L.display.contours);
      m.displayTexture.needsUpdate = true;
      this.display = { plan: L.display.plan, contours: L.display.contours };
    }

    const f = L.figure;
    this.figure.visible = !!f && f.presence > 0.01;
    if (f) {
      const p = FIGURE_PLACES[f.place];
      this.figure.position.set(p.x, 0, p.z);
      m.figure.transparent = f.presence < 1;
      m.figure.opacity = f.presence;
      m.shadowFigure.opacity = 0.45 * f.presence;
    }
  }

  dispose() {
    this.m.dispose();
    Object.values(this.geo).forEach((g) => g.dispose());
    this.key.shadow.map?.dispose();
    this.root.removeFromParent();
  }
}

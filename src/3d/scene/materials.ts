import {
  CanvasTexture,
  Color,
  FrontSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Material,
  type Texture,
} from "three";
import { ROOM, TABLE } from "../room";
import { surfaces } from "./palette";
import { beyondMaterial, outsideMaterial } from "./shaders";
import { concreteTextures, contactShadowTexture, cornerTexture, plasterTexture } from "./textures";

const JOINT = 2.4;

function standard(s: { color: string; roughness: number; metalness?: number }) {
  return new MeshStandardMaterial({
    color: new Color(s.color),
    roughness: s.roughness,
    metalness: s.metalness ?? 0,
    dithering: true,
  });
}

function shade(texture: Texture, opacity: number) {
  return new MeshBasicMaterial({
    color: "#000000",
    alphaMap: texture,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}

export function createRoomMaterials() {
  const { width: W, depth: D, behind: B, wallThickness: T } = ROOM;
  const floorLength = D + B + T;
  const concrete = concreteTextures([(W + 1.2) / JOINT, floorLength / JOINT]);
  const sideWall = plasterTexture([(D + B) / 3.4, 1]);
  const farWall = plasterTexture([1, 1]);
  const contactSoft = contactShadowTexture(0.32);
  const contactTight = contactShadowTexture(0.22);
  const corner = cornerTexture();

  // The display set into the table: its graphics are drawn into this canvas.
  const displayCanvas = document.createElement("canvas");
  displayCanvas.width = 2048;
  displayCanvas.height = Math.round((2048 * TABLE.display.width) / TABLE.display.length);
  const displayTexture = new CanvasTexture(displayCanvas);
  displayTexture.colorSpace = SRGBColorSpace;
  displayTexture.anisotropy = 8;

  const floor = standard(surfaces.floor);
  floor.map = concrete.map;
  floor.roughnessMap = concrete.roughnessMap;

  const sideWallMat = standard(surfaces.wall);
  sideWallMat.map = sideWall;
  const farWallMat = standard(surfaces.wall);
  farWallMat.map = farWall;
  // The far wall panels are both surface and occluder: render their outer faces into the shadow map.
  farWallMat.shadowSide = FrontSide;

  const display = standard(surfaces.display);
  display.emissive = new Color("#FFFFFF");
  display.emissiveMap = displayTexture;

  const materials = {
    // Thick, unseen boxes that only cast shadows, so the key light enters through the opening alone.
    occluder: new MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: FrontSide }),
    floor,
    sideWall: sideWallMat,
    farWall: farWallMat,
    ceiling: standard(surfaces.ceiling),
    table: standard(surfaces.table),
    display,
    steel: standard(surfaces.steel),
    drawer: standard(surfaces.drawer),
    pull: standard(surfaces.pull),
    pendant: standard(surfaces.pendant),
    diffuser: new MeshStandardMaterial({ color: "#000000", emissive: new Color("#FFF1DE"), roughness: 1 }),
    figure: standard(surfaces.figure),
    beyond: beyondMaterial(),
    outside: outsideMaterial(-D - T),
    // Occlusion where things meet the floor and walls meet each other.
    shadowTable: shade(contactSoft, 0.5),
    shadowCabinet: shade(contactTight, 0.75),
    shadowFigure: shade(contactSoft, 0.45),
    cornerFloor: shade(corner, 0.42),
    cornerWall: shade(corner, 0.3),
  } satisfies Record<string, Material>;

  const textures = [
    concrete.map,
    concrete.roughnessMap,
    sideWall,
    farWall,
    contactSoft,
    contactTight,
    corner,
    displayTexture,
  ];

  return {
    ...materials,
    displayCanvas,
    displayTexture,
    dispose() {
      Object.values(materials).forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export type RoomMaterials = ReturnType<typeof createRoomMaterials>;

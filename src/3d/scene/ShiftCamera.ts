import { PerspectiveCamera } from "three";

/**
 * A perspective camera with a shift lens. The camera stays level, so
 * verticals stay vertical, and the picture is moved within the frame instead,
 * the way architectural photographers compose interiors. `shift` is in
 * normalised device units: +x moves the picture right, +y up.
 */
export class ShiftCamera extends PerspectiveCamera {
  shiftX = 0;
  shiftY = 0;

  override updateProjectionMatrix() {
    super.updateProjectionMatrix();
    // x_ndc = (e0·x + e8·z) / -z, so adding -shift to e8 adds +shift to x_ndc.
    // (The base constructor calls this before the fields below exist.)
    const e = this.projectionMatrix.elements;
    e[8] -= this.shiftX ?? 0;
    e[9] -= this.shiftY ?? 0;
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
}

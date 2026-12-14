import { describe, expect, it } from "vitest";
import { BUCKETS, documentPath, incomingPath } from "./paths";

const caseId = "3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b";
const docId = "d0c00000-0000-4000-8000-000000000001";

describe("storage paths", () => {
  it("puts an original under its request", () => {
    expect(incomingPath(caseId, docId)).toBe(`${caseId}/${docId}`);
  });

  it("names a rebuilt file by its type", () => {
    expect(documentPath(caseId, docId, "application/pdf")).toBe(`${caseId}/${docId}.pdf`);
    expect(documentPath(caseId, docId, "image/jpeg")).toBe(`${caseId}/${docId}.jpg`);
  });

  it("matches the paths the database queues for deletion (lower-case ids)", () => {
    expect(incomingPath(caseId.toUpperCase(), docId.toUpperCase())).toBe(`${caseId}/${docId}`);
  });

  it("refuses anything that isn't an id", () => {
    for (const bad of [`${caseId}/..`, "../other", `${caseId}/x`, "", "M20-ABCDEF"]) {
      expect(() => incomingPath(bad, docId)).toThrow();
      expect(() => documentPath(caseId, bad, "image/jpeg")).toThrow();
    }
  });

  it("names the two private buckets", () => {
    expect(BUCKETS).toEqual({ incoming: "family-uploads-incoming", documents: "family-documents" });
  });
});

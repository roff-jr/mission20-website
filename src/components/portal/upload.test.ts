import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/(account)/document-actions", () => ({ beginDocumentAction: vi.fn(), finishDocumentAction: vi.fn() }));
const { fileProblem, labelFromFile } = await import("./upload");

const file = (name: string, type: string, bytes = 10) => new File([new Uint8Array(bytes)], name, { type });

describe("choosing a file", () => {
  it("takes PDF, JPG and PNG up to 10 MB", () => {
    expect(fileProblem(file("a.pdf", "application/pdf"))).toBeNull();
    expect(fileProblem(file("a.jpeg", "image/jpeg"))).toBeNull();
    expect(fileProblem(file("a.png", "image/png"))).toBeNull();
    expect(fileProblem(file("a.docx", "application/msword"))).toMatch(/isn't accepted/);
    expect(fileProblem(file("a.pdf", "application/pdf", 0))).toMatch(/Choose a file/);
    expect(fileProblem(file("a.pdf", "application/pdf", 10 * 1024 * 1024 + 1))).toMatch(/over 10 MB/);
  });

  it("suggests a name without long numbers from the file's own", () => {
    expect(labelFromFile("Retirement_orders-2026.pdf")).toBe("Retirement orders 2026");
    expect(labelFromFile("scan_123456789.jpg")).toBe("scan");
  });
});

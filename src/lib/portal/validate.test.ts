import { describe, expect, it } from "vitest";
import { applicationPayload, applicationSchema, fieldErrors, registerSchema } from "./validate";

const good = {
  request_id: "3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b",
  applying_for: "spouse",
  relationship: "Wife",
  applicant_name: "Test Applicant",
  applicant_email: "Applicant@Example.com ",
  applicant_phone: "+1 555 010 0100",
  applicant_country: "US",
  member_name: "Test Member",
  branch: "navy",
  branch_other: "",
  member_country: "US",
  service_status: "active",
  years_of_service: "19",
  rank: "",
  retirement_status: "planning",
  estimated_retirement: "2027-06-30",
  assistance_type: "eligibility",
  situation: "We would like to understand which retirement rules apply at twenty years.",
  acknowledged: "on",
};

const errorsFor = (change: Record<string, unknown>) => {
  const result = applicationSchema.safeParse({ ...good, ...change });
  return result.success ? {} : fieldErrors(result.error);
};

describe("the application form", () => {
  it("accepts a complete application and tidies the email address", () => {
    const parsed = applicationSchema.parse(good);
    expect(parsed.applicant_email).toBe("applicant@example.com");
    expect(applicationPayload(parsed)).toMatchObject({ years_of_service: 19, rank: null, acknowledged: true });
  });

  it("asks for the relationship and the service member unless you apply for yourself", () => {
    expect(errorsFor({ relationship: "" })).toHaveProperty("relationship");
    expect(errorsFor({ relationship: "Uncle" })).toHaveProperty("relationship");
    expect(errorsFor({ member_name: "" })).toHaveProperty("member_name");
    expect(errorsFor({ applying_for: "self", relationship: "", member_name: "" })).toEqual({});
  });

  it("uses the applicant's own name when they are the service member", () => {
    const parsed = applicationSchema.parse({ ...good, applying_for: "self", member_name: "Someone Else" });
    expect(applicationPayload(parsed)).toMatchObject({ relationship: "Self", member_name: "Test Applicant" });
  });

  it("drops a retirement date that doesn't apply", () => {
    const parsed = applicationSchema.parse({ ...good, retirement_status: "not-started" });
    expect(applicationPayload(parsed).estimated_retirement).toBeNull();
  });

  it("refuses Social Security and account numbers, wherever they are typed", () => {
    expect(errorsFor({ situation: `${good.situation} My SSN is 123-45-6789.` }).situation).toMatch(/Social Security/);
    expect(errorsFor({ rank: "4111 1111 1111 1111" }).rank).toMatch(/card number/);
  });

  it("won't go without the acknowledgment", () => {
    expect(errorsFor({ acknowledged: undefined })).toHaveProperty("acknowledged");
  });

  it("needs the name of the force when the branch isn't listed", () => {
    expect(errorsFor({ branch: "other" })).toHaveProperty("branch_other");
    expect(errorsFor({ branch: "other", branch_other: "Royal Navy" })).toEqual({});
  });
});

describe("registration", () => {
  const base = { fullName: "Test Person", email: "person@example.com", password: "quiet-harbor-27", agree: "on" };
  const errors = (change: object) => {
    const r = registerSchema.safeParse({ ...base, ...change });
    return r.success ? {} : fieldErrors(r.error);
  };

  it("takes a name, an email address and a password of 10 to 72 characters", () => {
    expect(errors({})).toEqual({});
    expect(errors({ password: "short" })).toHaveProperty("password");
    expect(errors({ password: "x".repeat(73) })).toHaveProperty("password");
    expect(errors({ password: "person-2026-x" })).toHaveProperty("password");
    expect(errors({ email: "not-an-address" })).toHaveProperty("email");
    expect(errors({ agree: undefined })).toHaveProperty("agree");
  });
});

import { expect, test, type Page } from "@playwright/test";
import {
  administrator,
  confirm,
  fillApplication,
  inbox,
  mailTo,
  newEmail,
  password,
  pdf,
  person,
  register,
  seen,
  signIn,
  sql,
  submitApplication,
  teamInbox,
  someAddress,
} from "./helpers";

/** The twelve checks from the brief, in order, with two people at their own browsers. */
test.describe.serial("an application from start to finish", () => {
  const email = newEmail("dana");
  let applicant: Page;
  let admin: Page;
  let reference: string;

  test.beforeAll(async ({ browser }) => {
    admin = (await administrator(browser, "Riley Admin")).page;
    applicant = await (await browser.newContext({ extraHTTPHeaders: someAddress() })).newPage();
  });

  test("1. a new applicant creates an account and logs in", async () => {
    await register(applicant, email, "Dana Whitfield");

    // Nobody gets in before the address is confirmed.
    await applicant.goto("/portal/sign-in");
    await applicant.getByLabel("Email address").fill(email);
    await applicant.getByLabel(/^Password/).fill(password);
    await applicant.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(applicant.getByRole("button", { name: "Send a new link" })).toBeVisible();

    await confirm(applicant, email);
    await signIn(applicant, email);
    await expect(applicant.getByRole("heading", { level: 1 })).toHaveText("Welcome, Dana Whitfield");
    const welcome = await mailTo(email, /account is open/);
    const number = sql(`select account_number from public.applicant_profiles where email = '${email}'`);
    expect(welcome.body).toContain(number);
    await expect(seen(applicant, number, { exact: true })).toBeVisible();

    await admin.goto("/admin/notifications");
    await expect(admin.getByRole("link", { name: "Dana Whitfield opened an account" })).toBeVisible();
  });

  test("2 and 3. they apply for a family member, it's saved and gets its own case number", async () => {
    await fillApplication(applicant, { who: /Husband or wife/, relationship: "Husband", member: "Marcus Whitfield" });
    await expect(seen(applicant, "Applying for someone else")).toBeVisible();
    reference = await submitApplication(applicant);
    expect(reference).toMatch(/^M20-20\d\d-\d{5}$/);
    await expect(seen(applicant, `We also emailed your case number to ${email}`)).toBeVisible();
    await mailTo(email, new RegExp(`received your application: ${reference}`));

    const saved = sql(`select a.applying_for, a.relationship, m.full_name, c.status
                         from public.cases c join public.applications a on a.id = c.application_id
                         join public.service_member_profiles m on m.id = a.service_member_id
                        where c.reference = '${reference}'`);
    expect(saved).toBe("spouse|Husband|Marcus Whitfield|submitted");

    await applicant.getByRole("link", { name: "Open your case" }).click();
    await expect(applicant.getByRole("heading", { level: 1 })).toHaveText(reference);
    await expect(seen(applicant, "Marcus Whitfield")).toBeVisible();
    await expect(applicant.getByRole("heading", { name: "Next steps" })).toBeVisible();
  });

  test("4 and 5. the administrator is told, opens it and reads it", async () => {
    await mailTo(teamInbox, new RegExp(`New application: ${reference}`));
    await admin.goto("/admin/notifications");
    await admin.getByRole("link", { name: `Dana Whitfield submitted an application, case ${reference}` }).click();
    await expect(admin.getByRole("heading", { level: 1 })).toHaveText(reference);
    await expect(seen(admin, "We want to know what the last year before retirement")).toBeVisible();
    await expect(seen(admin, "Retirement Eligibility Guidance")).toBeVisible();
    await expect(seen(admin, /General information only/)).toBeVisible();
  });

  test("6 and 7. the administrator writes, and the applicant gets it without reloading and replies", async () => {
    await applicant.goto(`/portal/messages/${reference}`);
    await expect(seen(applicant, "No messages yet")).toBeVisible();

    await admin.goto(`/admin/messages/${reference}`);
    await admin
      .getByLabel("Message to the applicant")
      .fill("Thanks for writing. Has Marcus had his retirement briefing?");
    await admin.getByRole("button", { name: "Send", exact: true }).click();
    await expect(admin.getByRole("log").getByText("Has Marcus had his retirement briefing?")).toBeVisible();

    const log = applicant.getByRole("log");
    await expect(seen(log, "Has Marcus had his retirement briefing?")).toBeVisible({ timeout: 15_000 });
    await expect(seen(log, "Riley Admin")).toBeVisible();
    await mailTo(email, new RegExp(`New message about case ${reference}`));

    await applicant.getByLabel("Message to our team").fill("Not yet. He was told it's in March.");
    await applicant.getByRole("button", { name: "Send", exact: true }).click();
    await expect(seen(log, "He was told it's in March.")).toBeVisible();
    await expect(applicant.getByLabel("Message to our team")).toHaveValue("");
  });

  test("8. the administrator gets the reply and answers again", async () => {
    const log = admin.getByRole("log");
    await expect(seen(log, "He was told it's in March.")).toBeVisible({ timeout: 15_000 });
    await mailTo(teamInbox, new RegExp(`New message on case ${reference}`));
    await admin.getByLabel("Send as").selectOption("information-request");
    await admin.getByLabel("Message to the applicant").fill("Please send us the date once he has it.");
    await admin.getByRole("button", { name: "Send", exact: true }).click();
    await expect(seen(log, "Please send us the date once he has it.")).toBeVisible();
    await mailTo(email, new RegExp(`We need something from you: ${reference}`));

    await admin.goto("/admin/notifications");
    await expect(admin.getByRole("link", { name: `Dana Whitfield replied on case ${reference}` })).toBeVisible();
    await admin.goto("/admin/follow-ups");
    await expect(seen(admin, "Please send us the date once he has it.")).toBeVisible();
  });

  test("9 and 10. the status changes, and the applicant sees it with a notification", async () => {
    await admin.goto(`/admin/cases/${reference}`);
    await admin.getByLabel("New status").selectOption("in-progress");
    await admin.getByLabel("Note for the applicant").fill("We've started on your questions.");
    await admin.getByRole("button", { name: "Change status" }).click();
    await expect(
      admin.getByText("Status changed to In Progress. The applicant has a notification and an email."),
    ).toBeVisible();

    await applicant.goto("/portal/notifications");
    await applicant.getByRole("link", { name: `Case ${reference} is now In Progress` }).click();
    await expect(applicant.getByRole("heading", { level: 1 })).toHaveText(reference);
    await expect(seen(applicant, "In Progress")).toBeVisible();
    await expect(seen(applicant, "We've started on your questions.")).toBeVisible();
    await mailTo(email, new RegExp(`${reference} is now In Progress`));
    await applicant.goto("/portal");
    await expect(seen(applicant, "In Progress")).toBeVisible();
  });

  test("11. the applicant adds a document and opens it, and so does the administrator", async () => {
    await applicant.goto(`/portal/cases/${reference}`);
    await applicant.getByLabel(/^File/).setInputFiles({
      name: "marriage-certificate.pdf",
      mimeType: "application/pdf",
      buffer: await pdf("Marriage certificate"),
    });
    await applicant.getByRole("checkbox", { name: /I've covered/ }).check();
    await applicant.getByRole("button", { name: "Add document" }).click();
    await expect(seen(applicant, /is on the case\./)).toBeVisible({ timeout: 30_000 });
    const open = applicant.getByRole("link", { name: /^Open marriage certificate/i });
    const href = (await open.getAttribute("href"))!;
    for (const who of [applicant, admin]) {
      const res = await who.request.get(href);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("application/pdf");
      expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
    }
    await admin.goto("/admin/notifications");
    await expect(admin.getByRole("link", { name: new RegExp(`New document on case ${reference}`) })).toBeVisible();
    await applicant.goto("/portal/documents");
    await expect(seen(applicant, reference)).toBeVisible();
  });

  test("11b. a file that isn't what it says is turned away", async () => {
    await applicant.goto(`/portal/cases/${reference}`);
    await applicant.getByLabel(/^File/).setInputFiles({
      name: "letter.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("MZ this is a program, whatever it says"),
    });
    await applicant.getByRole("checkbox", { name: /I've covered/ }).check();
    await applicant.getByRole("button", { name: "Add document" }).click();
    await expect(seen(applicant, /isn't a PDF, JPG or PNG inside/)).toBeVisible({ timeout: 30_000 });
  });

  test("12. another applicant can't reach any of it", async ({ browser }) => {
    const { page: stranger } = await person(browser, "Sam Stranger");
    const document = sql(`select d.id from public.case_documents d join public.cases c on c.id = d.case_id
                           where c.reference = '${reference}' and d.status = 'ready' limit 1`);
    const account = sql(`select account_number from public.applicant_profiles where email = '${email}'`);

    for (const path of [`/portal/cases/${reference}`, `/portal/messages/${reference}`]) {
      await stranger.goto(path);
      await expect(stranger.getByText("Marcus Whitfield")).toHaveCount(0);
      await expect(stranger.getByRole("heading", { level: 1 })).not.toHaveText(reference);
    }
    const doc = await stranger.request.get(`/portal/documents/${document}`);
    expect(doc.url()).toContain("document=gone");
    expect(doc.headers()["content-type"]).toContain("text/html");
    const live = await stranger.request.get(`/live?case=${reference}&after=0`);
    expect(live.status()).toBe(404);

    // Administrator pages send them back to their own.
    for (const path of ["/admin", `/admin/cases/${reference}`, `/admin/applicants/${account}`, "/admin/audit"]) {
      await stranger.goto(path);
      await expect(stranger).toHaveURL(/\/portal/);
      await expect(stranger.getByText("Marcus Whitfield")).toHaveCount(0);
    }
    await stranger.goto("/portal/messages?q=Whitfield");
    await expect(stranger.getByText("Whitfield")).toHaveCount(0);
  });

  test("closing the case ends the conversation and keeps the record", async () => {
    await admin.goto(`/admin/cases/${reference}`);
    await admin.getByRole("textbox", { name: "Internal note" }).fill("Private: called twice, no answer.");
    await admin.getByRole("button", { name: "Add note" }).click();
    await expect(seen(admin, "Private: called twice, no answer.")).toBeVisible();
    await admin.getByLabel("New status").selectOption("closed");
    await admin.getByRole("button", { name: "Change status" }).click();
    await expect(seen(admin, /Status changed to Closed/)).toBeVisible();

    await applicant.goto(`/portal/cases/${reference}`);
    await expect(seen(applicant, "This case is closed, so it doesn't take new messages.")).toBeVisible();
    await expect(applicant.getByRole("log").getByText("He was told it's in March.")).toBeVisible();
    await expect(applicant.getByText("Private: called twice")).toHaveCount(0);

    await admin.goto(`/admin/audit?case=${reference}`);
    for (const line of ["Opened the case", "Changed the status", "Added an internal note", "Submitted an application"])
      await expect(seen(admin, line)).toBeVisible();
  });

  test("emails carry a case number and a link, never what was written", async () => {
    const all = [...(await inbox(email)), ...(await inbox(teamInbox)).filter((m) => m.body.includes(reference))];
    expect(all.length).toBeGreaterThan(5);
    for (const m of all) expect(`${m.subject} ${m.body}`).not.toMatch(/Marcus|briefing|March|last year before/);
  });
});

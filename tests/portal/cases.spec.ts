import { expect, test } from "@playwright/test";
import {
  administrator,
  fillApplication,
  linkIn,
  mailTo,
  newEmail,
  pdf,
  person,
  seen,
  sql,
  submitApplication,
  someAddress,
} from "./helpers";

test("an application can carry documents, and the next one starts clean", async ({ browser }) => {
  const { page } = await person(browser, "Fran Files");
  await fillApplication(page, {});
  await page.getByLabel(/^Choose files/).setInputFiles([
    { name: "briefing-notes.pdf", mimeType: "application/pdf", buffer: await pdf("Notes") },
    { name: "not-really.pdf", mimeType: "application/pdf", buffer: Buffer.from("MZ a program") },
  ]);
  await expect(page.getByLabel("Name of document 1")).toHaveValue(/briefing notes/i);
  await page.getByRole("checkbox", { name: /I've covered/ }).check();
  const first = await submitApplication(page);
  // The good one is in. The bad one is named, and the application still went through.
  await expect(seen(page, /not really/i)).toBeVisible();
  expect(
    sql(`select string_agg(lower(d.label), ',') from public.case_documents d join public.cases c on c.id = d.case_id
          where c.reference = '${first}' and d.status = 'ready'`),
  ).toBe("briefing notes");

  // Away and back by links, the way people move around.
  await page.getByRole("link", { name: "Open your case" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(first);
  await page
    .getByRole("navigation", { name: "Applicant portal" })
    .getByRole("link", { name: "New application" })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "New application" })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Myself/ })).not.toBeChecked();
  await expect(seen(page, "We received your application")).toHaveCount(0);

  await fillApplication(page, {});
  const second = await submitApplication(page);
  expect(second).not.toBe(first);
  await page.goto("/portal/applications");
  for (const reference of [first, second]) await expect(seen(page, reference)).toBeVisible();
});

test("a half-filled application is still there after looking at another page", async ({ browser }) => {
  const { page } = await person(browser, "Dee Draft");
  await page
    .getByRole("navigation", { name: "Applicant portal" })
    .getByRole("link", { name: "New application" })
    .click();
  await page.getByRole("radio", { name: /Myself/ }).check({ force: true });
  await page.getByRole("textbox", { name: "Your situation" }).fill("Halfway through this.");
  await page.getByRole("navigation", { name: "Applicant portal" }).getByRole("link", { name: "Documents" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /documents/i })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("textbox", { name: "Your situation" })).toHaveValue("Halfway through this.");
});

test("the form says what's missing and sends nothing", async ({ browser }) => {
  const { page, email } = await person(browser, "Mia Missing");
  await page.goto("/portal/apply");
  await page.getByRole("radio", { name: /Friend or someone else/ }).check({ force: true });
  await page.getByRole("button", { name: "Submit application" }).click();
  const summary = page.getByRole("alert").filter({ hasText: /phone/i }).first();
  await expect(summary).toBeVisible();
  // Each line leads to its box.
  await summary.getByRole("link", { name: /situation/i }).click();
  await expect(page.getByRole("textbox", { name: "Your situation" })).toBeFocused();
  // Numbers we never want are refused before anything is saved.
  await fillApplication(page, { situation: "My social security number is 123-45-6789 if that helps you." });
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(seen(page, /Social Security/i)).toBeVisible();
  expect(
    sql(`select count(*) from public.cases c join public.applicant_profiles p on p.id = c.applicant_id
          where p.email = '${email}'`),
  ).toBe("0");
});

test("the service member decides: agree, then take it back", async ({ browser }) => {
  const [{ page: applicant }, { page: admin }] = await Promise.all([
    person(browser, "Ana Asks"),
    administrator(browser, "Robin Admin"),
  ]);
  await fillApplication(applicant, { who: /Son or daughter/, relationship: "Son", member: "Leo Asks" });
  const reference = await submitApplication(applicant);
  await applicant.goto(`/portal/cases/${reference}`);
  await expect(applicant.getByRole("radio", { name: "The service member's" })).toHaveCount(0);

  const member = newEmail("leo");
  await admin.goto(`/admin/cases/${reference}`);
  await admin.getByLabel("Service member's own email address").fill(member);
  await admin.getByRole("button", { name: "Email the service member" }).click();
  await expect(seen(admin, `We emailed ${member}. The link lasts 14 days.`)).toBeVisible();

  const link = linkIn(await mailTo(member, /./));
  const phone = await (await browser.newContext({ extraHTTPHeaders: someAddress() })).newPage();
  await phone.goto(link);
  await expect(seen(phone, /Ana Asks/)).toBeVisible();
  await phone.getByRole("button", { name: "I agree", exact: true }).click();
  // Wait for the answer itself: the form clears its fields when it arrives.
  await expect(seen(phone, "Type your full name to agree.")).toBeVisible();
  await phone.getByRole("textbox", { name: /Your full name/ }).fill("Leo Asks");
  await phone.getByRole("button", { name: "I agree", exact: true }).click();
  await expect(phone.getByRole("button", { name: "Take back my authorization" })).toBeVisible();

  await applicant.goto(`/portal/cases/${reference}`);
  await applicant.getByRole("radio", { name: "The service member's" }).check({ force: true });
  await applicant.getByLabel(/^File/).setInputFiles({
    name: "service-record.pdf",
    mimeType: "application/pdf",
    buffer: await pdf("Service record"),
  });
  await applicant.getByRole("checkbox", { name: /I've covered/ }).check();
  await applicant.getByRole("button", { name: "Add document" }).click();
  await expect(seen(applicant, /is on the case\./)).toBeVisible({ timeout: 30_000 });

  await phone.goto(link);
  await phone.getByRole("button", { name: "Take back my authorization" }).click();
  await expect(phone.getByRole("heading", { name: "You took it back" })).toBeVisible();
  // Their records leave with it, for the applicant and for the team.
  for (const [page, path] of [
    [applicant, `/portal/cases/${reference}`],
    [admin, `/admin/cases/${reference}`],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: /^Open service record/i })).toHaveCount(0);
  }
});

test("a service member can say no", async ({ browser }) => {
  const [{ page: applicant }, { page: admin }] = await Promise.all([
    person(browser, "Nina Asks"),
    administrator(browser, "Robin Admin"),
  ]);
  await fillApplication(applicant, { who: /Friend or someone else/, relationship: "Friend", member: "Omar Private" });
  const reference = await submitApplication(applicant);
  const member = newEmail("omar");
  await admin.goto(`/admin/cases/${reference}`);
  await admin.getByLabel("Service member's own email address").fill(member);
  await admin.getByRole("button", { name: "Email the service member" }).click();
  const link = linkIn(await mailTo(member, /./));
  const phone = await (await browser.newContext({ extraHTTPHeaders: someAddress() })).newPage();
  await phone.goto(link);
  await phone.getByRole("button", { name: /^I don.t agree$/ }).click();
  await expect(phone.getByRole("heading", { name: "You said no" })).toBeVisible();
  await phone.goto(link);
  await expect(phone.getByRole("button", { name: "I agree", exact: true })).toHaveCount(0);
});

test("the team can assign, set next steps, finish follow-ups and find people", async ({ browser }) => {
  // Names of their own, so an earlier run's people don't answer to them.
  const run = Date.now().toString(36);
  const [{ page: applicant }, { page: admin }, { page: staff }, { page: colleague }] = await Promise.all([
    person(browser, `Quentin ${run}`),
    administrator(browser, "Alex Lead"),
    administrator(browser, `Sky ${run}`, "staff"),
    administrator(browser, `Jo ${run}`, "staff"),
  ]);
  await fillApplication(applicant, {});
  const reference = await submitApplication(applicant);

  await admin.goto(`/admin/cases/${reference}`);
  await admin.getByLabel("Assigned to").selectOption({ label: `Sky ${run}` });
  await admin.getByRole("button", { name: "Save", exact: true }).click();
  await expect(seen(admin, "Case assigned.")).toBeVisible();
  await admin.getByRole("textbox", { name: "Next steps" }).fill("We'll write by Friday with the first checklist.");
  await admin.getByRole("button", { name: "Save next steps" }).click();
  await expect(seen(admin, "Saved. The applicant sees this on the case.")).toBeVisible();
  await applicant.goto(`/portal/cases/${reference}`);
  await expect(seen(applicant, "We'll write by Friday with the first checklist.")).toBeVisible();
  await expect(seen(applicant, `Sky ${run}`)).toBeVisible();

  // Search, by name and by case number.
  for (const q of [run, reference]) {
    await staff.goto(`/admin/cases?q=${q}`);
    await expect(staff.getByRole("link", { name: reference }).first()).toBeVisible();
    await staff.goto(`/admin/messages?q=${q}`);
    await expect(seen(staff, reference)).toBeVisible();
  }
  // Once a case is someone's, other staff don't see it. An administrator still does.
  await colleague.goto(`/admin/cases?q=${reference}`);
  await expect(seen(colleague, "No cases match.")).toBeVisible();
  await colleague.goto(`/admin/cases/${reference}`);
  await expect(colleague.getByText(`Quentin ${run}`)).toHaveCount(0);
  await colleague.goto(`/admin/audit?case=${reference}`);
  await expect(colleague.getByRole("heading", { name: "Audit log" })).toBeVisible();
  await expect(colleague.getByText(`Quentin ${run}`)).toHaveCount(0);
  await expect(colleague.getByRole("link", { name: reference })).toHaveCount(0);

  await staff.goto("/admin/cases?q=nobody-by-this-name");
  await expect(staff.getByRole("link", { name: reference })).toHaveCount(0);
  await staff.goto(`/admin/applicants?q=${run}`);
  await expect(seen(staff, `Quentin ${run}`)).toBeVisible();
  await staff.getByRole("link", { name: /^M20-A\d+$/ }).click();
  await expect(staff.getByRole("heading", { level: 1, name: `Quentin ${run}` })).toBeVisible();
  await expect(seen(staff, reference)).toBeVisible();

  await staff.goto(`/admin/messages/${reference}`);
  await staff.getByLabel("Send as").selectOption("information-request");
  await staff.getByLabel("Message to the applicant").fill("Which month are you aiming for?");
  await staff.getByRole("button", { name: "Send", exact: true }).click();
  await expect(staff.getByRole("log").getByText("Which month are you aiming for?")).toBeVisible();
  await staff.goto("/admin/follow-ups");
  const item = staff.getByRole("listitem").filter({ hasText: reference });
  await item.getByRole("button", { name: "Mark done" }).click();
  await expect(item.filter({ visible: true }).getByRole("button", { name: "Mark done" })).toHaveCount(0);
  expect(
    sql(`select count(*) from public.case_requests r join public.cases c on c.id = r.case_id
          where c.reference = '${reference}' and r.completed_at is not null`),
  ).toBe("1");
});

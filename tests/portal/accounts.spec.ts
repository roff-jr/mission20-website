import { expect, test } from "@playwright/test";
import {
  confirm,
  inbox,
  linkIn,
  mailTo,
  newEmail,
  password,
  person,
  register,
  seen,
  signIn,
  sql,
  someAddress,
} from "./helpers";

// Attempts are limited per address, so each test comes from its own.
test.beforeEach(({ page }) => page.setExtraHTTPHeaders(someAddress()));

test("an address can only have one account, and the page doesn't say so", async ({ page, browser }) => {
  const { email } = await person(browser, "Lee First");
  await register(page, email, "Someone Else", "another long password 7");
  const mail = await mailTo(email, /already have/);
  expect(mail.body).toContain("/portal/forgot-password");
  expect(sql(`select count(*) from auth.users where email = '${email}'`)).toBe("1");
  expect(sql(`select full_name from public.applicant_profiles where email = '${email}'`)).toBe("Lee First");

  // The second password opens nothing.
  await page.goto("/portal/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel(/^Password/).fill("another long password 7");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(seen(page, /don't match|isn't right|wrong/i)).toBeVisible();
  await expect(page).toHaveURL(/sign-in/);
});

test("registering again before confirming uses the newest name and password", async ({ page }) => {
  const email = newEmail("twice");
  await register(page, email, "Planted Name", "somebody elses password 9");
  const first = linkIn(await mailTo(email, /Confirm your email/));
  await register(page, email, "Real Name", password);
  await expect.poll(async () => (await inbox(email)).length).toBe(2);

  // The first link no longer works.
  await page.goto(first);
  await page.getByRole("button", { name: "Confirm my email" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();

  await confirm(page, email);
  await signIn(page, email);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome, Real Name");
});

test("a forgotten password can be reset once, which signs out every device", async ({ page, browser }) => {
  const { page: elsewhere, email } = await person(browser, "Pat Forgot");
  await page.goto("/portal/sign-in");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Forgot your password?" })).toBeVisible();
  // The sign-in page is still in the document, hidden, so ask for the box people can see.
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("button", { name: "Email me a link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  const link = linkIn(await mailTo(email, /Set a new/));

  await page.goto(link);
  await page.getByLabel(/^New password/).fill("short");
  await page.getByRole("button", { name: "Save new password" }).click();
  // The reply, and not the hint that is always under the box.
  await expect(seen(page, "Use at least 10 characters.")).toBeVisible();

  const next = "fresh harbor window 88";
  await page.getByLabel(/^New password/).fill(next);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page).toHaveURL(/sign-in/);
  await signIn(page, email, next);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome, Pat Forgot");

  await elsewhere.goto("/portal/settings");
  await expect(elsewhere).toHaveURL(/sign-in/);

  // The link is spent.
  await elsewhere.goto(link);
  await elsewhere.getByLabel(/^New password/).fill("yet another password 5");
  await elsewhere.getByRole("button", { name: "Save new password" }).click();
  await expect(elsewhere.getByRole("alert").first()).toBeVisible();
  await expect(elsewhere).not.toHaveURL(/sign-in/);
});

test("asking to reset an address with no account looks the same and sends nothing", async ({ page }) => {
  const email = newEmail("nobody");
  await page.goto("/portal/forgot-password");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Email me a link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  expect(await inbox(email)).toHaveLength(0);
});

test("personal details and the password can be changed, and signing out ends the session", async ({ browser }) => {
  const { page, email } = await person(browser, "Kim Settings");
  await page.goto("/portal/settings");
  await page.getByLabel("Full name").fill("Kim Newname");
  await page.getByLabel("Phone number").fill("+44 20 7946 0958");
  await page.getByLabel(/^Country/).selectOption("GB");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(seen(page, /saved/i)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Full name")).toHaveValue("Kim Newname");
  await expect(page.getByLabel(/^Country/)).toHaveValue("GB");

  await page.getByLabel(/^Current password/).fill("not my password");
  await page.getByLabel(/^New password/).fill("brand new password 3");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(seen(page, "That isn't your current password.")).toBeVisible();
  await page.getByLabel(/^Current password/).fill(password);
  await page.getByLabel(/^New password/).fill("brand new password 3");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(seen(page, /password (is |has been )?changed/i)).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).first().click();
  await expect(seen(page, /signed out/i)).toBeVisible();
  // Back doesn't bring the account back.
  await page.goBack();
  await expect(page).toHaveURL(/\/portal\/sign-in/);
  await expect(page.getByText(email)).toHaveCount(0);
  await page.goto("/portal/cases");
  await expect(page).toHaveURL(/\/portal\/sign-in\?next=/);
  await signIn(page, email, "brand new password 3");
  await expect(page).toHaveURL(/\/portal\/cases$/);
});

test("signed-out visitors are sent to sign in, wherever they try", async ({ page }) => {
  for (const path of ["/portal", "/portal/messages", "/portal/cases/M20-2026-00001", "/admin", "/admin/applicants"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/portal\/sign-in/);
  }
  expect((await page.request.get("/live")).status()).toBe(401);
  // A link in from outside can't bounce people to another site after signing in.
  await page.goto("/portal/sign-in?next=https://example.com/");
  await expect(page.locator('input[name="next"][value*="example.com"]')).toHaveCount(0);
});

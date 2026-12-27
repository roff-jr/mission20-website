import { execFileSync } from "node:child_process";
import { expect, type Browser, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";

export type Mail = { to: string; subject: string; body: string; via: string; at: string };
export const teamInbox = "team@example.com";
export const password = "copper lantern orchard 41";

let counter = 0;
/** A new address each time, so runs never trip over each other. */
export const newEmail = (name: string) => `${name}.${Date.now().toString(36)}${counter++}@example.com`;

export async function inbox(to: string): Promise<Mail[]> {
  return (await fetch(`http://127.0.0.1:54321/inbox?to=${encodeURIComponent(to)}`)).json();
}

export async function mailTo(to: string, subject: RegExp): Promise<Mail> {
  let found: Mail | undefined;
  await expect
    .poll(async () => (found = (await inbox(to)).filter((m) => subject.test(m.subject)).at(-1)) !== undefined, {
      message: `an email to ${to} about ${subject}`,
    })
    .toBe(true);
  return found!;
}

/** The first link in an email, as a path on the site. */
export function linkIn(mail: Mail): string {
  const url = new URL(mail.body.match(/https?:\/\/\S+/)![0]);
  return url.pathname + url.search + url.hash;
}

/** Text people can see. Next.js also keeps text in the document that it hides: earlier pages, and parts still arriving. */
export const seen = (page: Page | Locator, text: string | RegExp, options?: { exact?: boolean }) =>
  page.getByText(text, options).filter({ visible: true }).first();

/** Runs SQL as the database owner, the way the first administrator is made. */
export function sql(query: string): string {
  return execFileSync("psql", ["postgres://postgres@127.0.0.1:54322/postgres", "-XAtc", query], {
    encoding: "utf8",
  }).trim();
}

export async function register(page: Page, email: string, name: string, pass = password) {
  await page.goto("/portal/register");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel(/^Password/).fill(pass);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
}

export async function confirm(page: Page, email: string) {
  await page.goto(linkIn(await mailTo(email, /Confirm your email/)));
  await page.getByRole("button", { name: "Confirm my email" }).click();
  await expect(page).toHaveURL(/\/portal\/sign-in/);
}

export async function signIn(page: Page, email: string, pass = password) {
  if (!/\/portal\/sign-in/.test(page.url())) await page.goto("/portal/sign-in");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel(/^Password/).fill(pass);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/sign-in/);
}

/** An internet address of their own, or the sign-up limit stops the tests, as it should. */
export const someAddress = () => ({
  "x-forwarded-for": `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 255)).join(".")}`,
});

/** Someone with a confirmed account, signed in, in a browser of their own. */
export async function person(browser: Browser, name: string, options: Parameters<Browser["newContext"]>[0] = {}) {
  const context: BrowserContext = await browser.newContext({ ...options, extraHTTPHeaders: someAddress() });
  const page = await context.newPage();
  const email = newEmail(name.split(" ")[0].toLowerCase());
  await register(page, email, name);
  await confirm(page, email);
  await signIn(page, email);
  return { context, page, email, name };
}

export async function administrator(
  browser: Browser,
  name: string,
  role: "admin" | "staff" = "admin",
  options: Parameters<Browser["newContext"]>[0] = {},
) {
  const who = await person(browser, name, options);
  sql(`update public.profiles set role = '${role}', display_name = '${name}'
         where id = (select id from auth.users where email = '${who.email}')`);
  await who.page.goto("/admin");
  await expect(who.page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  return who;
}

export type Answers = { who?: RegExp; relationship?: string; member?: string; situation?: string };

/** Fills in the application form. Returns before pressing the button. */
export async function fillApplication(page: Page, a: Answers = {}) {
  await page.goto("/portal/apply");
  await page.getByRole("radio", { name: a.who ?? /Myself/ }).check({ force: true });
  await page.getByLabel("Phone number").fill("+1 703 555 0142");
  await page.getByLabel(/^Country ?\(/).selectOption("US");
  if (a.relationship) {
    const box = page.getByLabel(/Relationship to/);
    if ((await box.evaluate((el) => el.tagName)) === "SELECT") await box.selectOption(a.relationship);
    else await box.fill(a.relationship);
  }
  if (a.member) await page.getByLabel("Full legal name").fill(a.member);
  await page.getByLabel("Military branch").selectOption({ label: "Army" });
  await page.getByLabel("Current service status").selectOption({ index: 1 });
  await page.getByLabel("Years of service").fill("19");
  await page.getByLabel("Retirement status").selectOption({ index: 1 });
  await page.getByLabel("What kind of help").selectOption({ label: "Retirement Eligibility Guidance" });
  await page
    .getByRole("textbox", { name: "Your situation" })
    .fill(a.situation ?? "We want to know what the last year before retirement usually looks like.");
  await page.getByRole("checkbox", { name: /I understand/ }).check();
}

export async function submitApplication(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(page.getByRole("heading", { name: "We received your application" })).toBeVisible({ timeout: 30_000 });
  const text = await page
    .getByText(/^M20-\d{4}-\d{5}$/)
    .first()
    .innerText();
  return text.trim();
}

export async function pdf(text: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([400, 300]).drawText(text, { x: 40, y: 200, size: 16, font });
  return Buffer.from(await doc.save());
}

import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("M2 homepage", () => {
  test("renders the skip link and primary CTAs", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(page.getByRole("link", { name: "Plan Your Visit" }).first()).toHaveAttribute("href", "/visit");
    await expect(page.getByRole("link", { name: "Explore Sermons" })).toHaveAttribute("href", "/sermons");

    await page.locator(".skip-link").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("keeps mobile navigation keyboard-usable with native details", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const navigation = page.locator(".nav-details");
    const summary = navigation.locator("summary");

    await expect(summary).toBeVisible();
    await expect(navigation).not.toHaveAttribute("open", "");
    await summary.click();
    await expect(page.getByRole("link", { name: "Plan Your Visit" }).first()).toBeVisible();
  });

  test("enhances authored form errors without generating application content", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send a message" }).click();
    await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("[data-error-summary]")).toBeVisible();
    await expect(page.locator("#name")).toBeFocused();
    await expect(page.locator("#name")).toHaveAttribute("aria-describedby", /name-error/);
  });

  test("has no horizontal overflow on a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("renders the supplied About content as semantic sections", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { name: "Biblical Truth", level: 3 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Love Our Neighbors", level: 3 })).toBeVisible();
    await expect(page.getByText("Christ’s love — in both word and deed", { exact: false }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Our denominational affiliation", level: 2 })).toBeVisible();
    await expect(page.locator(".distinctives-list > li")).toHaveCount(10);
  });

  test("puts newcomer information and service navigation in the homepage hierarchy", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "First Baptist Church", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sundays", level: 2 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Get directions" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Who we are Our story, beliefs, and the values that shape life together." })).toBeVisible();
  });

  test("uses the supplied church photography with meaningful alternatives", async ({ page }) => {
    await page.goto("/");
    const images = page.locator("main img");
    await expect(images).toHaveCount(11);
    const altText = await images.evaluateAll((elements) => elements.map((element) => element.getAttribute("alt")));
    expect(altText.every((alt) => Boolean(alt?.trim()))).toBe(true);
  });

  test("has no critical axe violations on the homepage", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("keeps the red Sunday schedule and Visit band readable across widths", async ({ page }) => {
    for (const route of ["/", "/visit"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      for (const width of [320, 375, 700, 768, 900, 1024, 1199, 1200, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${route} at ${width}px`).toBeLessThanOrEqual(width);
      }
    }
  });

  test("shows the new fellowship and Facebook details before the homepage address", async ({ page }) => {
    await page.goto("/");
    const band = page.locator(".home-service-band");
    await expect(band.getByText("Fellowship", { exact: true })).toBeVisible();
    await expect(band.getByText("Sunday · 12:00–12:30 p.m.", { exact: false })).toBeVisible();
    await expect(band.getByRole("link", { name: "Facebook" })).toHaveAttribute("href", "https://www.facebook.com/LaramieFirstBaptist/");
    const order = (await band.locator(".home-service-address").innerText()).toLowerCase();
    expect(order.indexOf("follow us")).toBeLessThan(order.indexOf("find us"));
  });

  test("renders the structured missions page and Women in Ministry poster", async ({ page }) => {
    await page.goto("/missions-and-ministries");
    await expect(page.getByRole("heading", { name: "Loving our Neighbors through Mission and Ministries", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Laramie community", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Camp Wyoba", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Women in ministry", level: 2 })).toBeVisible();
    await expect(page.getByRole("img", { name: /American Baptist Women in Ministry poster/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Visit Camp Wyoba" })).toHaveAttribute("href", "https://www.campwyoba.org");
  });

  test("renders core routes without JavaScript", async ({ browser }) => {
    test.setTimeout(60_000);
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    for (const route of ["/", "/visit", "/about", "/missions-and-ministries", "/contact", "/connect", "/sermons", "/events", "/leadership", "/give", "/sermons/synthetic-sermon-preview"]) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.ok()).toBe(true);
      await expect(page.locator("main#main-content")).toBeVisible();
    }

    await context.close();
  });
});

test.describe("M4 dynamic content pages", () => {
  test.setTimeout(60_000);

  test("gives each M4 route a clear primary heading", async ({ page }) => {
    const routes = [
      ["/sermons", "Sermons"],
      ["/events", "Events"],
      ["/leadership", "Leadership"],
      ["/give", "Give"],
    ] as const;

    for (const [route, heading] of routes) {
      await page.goto(route);
      await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
    }
  });

  test("keeps M4 routes within the viewport on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });

    for (const route of ["/sermons", "/events", "/leadership", "/give"]) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(320);
    }
  });

  test("has no critical axe violations on M4 routes", async ({ page }) => {
    for (const route of ["/sermons", "/events", "/leadership", "/give"]) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, route).toEqual([]);
    }
  });

  test("links the local sermon fixture to a server-rendered detail page", async ({ page }) => {
    await page.goto("/sermons");
    await page.getByRole("link", { name: "Sermon details" }).click();
    await expect(page.getByRole("heading", { name: "[Synthetic fixture] Sermon preview", level: 1 })).toBeVisible();
  });

  test("shows the supplied schedule, gatherings, and communion practice", async ({ page }) => {
    await page.goto("/visit");
    await expect(page.getByText("Sunday · 9:30–10:30 a.m.", { exact: false })).toBeVisible();
    await expect(page.getByText("Sunday · 11:00 a.m.–12:00 p.m.", { exact: false })).toBeVisible();
    await expect(page.getByText("Sunday · 12:00–12:30 p.m.", { exact: false })).toBeVisible();
    await expect(page.getByText("Women’s Bible Study", { exact: true })).toBeVisible();
    await expect(page.getByText("Men’s Group", { exact: true })).toBeVisible();
    await expect(page.locator(".visit-hero").getByRole("img", { name: /stained-glass window/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Open Communion" })).toBeVisible();
    await expect(page.getByText("There’s plenty of space.")).toBeVisible();
    await expect(page.getByText(/Entrances are on the north and east sides/)).toBeVisible();
    await expect(page.getByRole("img", { name: /Aerial map of the church grounds/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Children and nursery" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "What to expect" })).toHaveCount(0);
  });

  test("shows the pastor first, ordered staff, and both updated committees without old portraits", async ({ page }) => {
    await page.goto("/leadership");
    const main = page.locator("main");
    await expect(main.getByRole("heading", { level: 2 }).first()).toHaveText("Pastor Lummi Kaping");
    await expect(main.locator(".m4-person h3")).toHaveText([
      "Maggie Harrop", "Don Hines", "Yeseul Mun", "Daniel Sanchez", "Morley Langdon",
      "Kathie Wagstaff", "Phyllis Dunbar", "Jackie Carter", "Doug Carr", "Jane Langdon",
    ]);
    await expect(main.locator(".m4-committee-row h3")).toHaveText(["Ministry Council", "Strategic Planning Committee"]);
    await expect(main.locator(".m4-committee-row").first()).toContainText("Kathie Wagstaff");
    await expect(main.locator(".m4-committee-row").first()).toContainText("Lori Gonzales");
    await expect(main.locator(".m4-committee-row").last()).toContainText("John Stolz");
    await expect(main.locator("img")).toHaveCount(0);
  });

  test("removes both requested homepage photos and links to the activity list from About", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".home-media-section img, .home-welcome img")).toHaveCount(0);
    await page.goto("/about");
    await expect(page.locator("main").getByRole("link", { name: "Explore missions and ministries" })).toHaveAttribute("href", "/missions-and-ministries");
  });

  test("makes the supplied contact details directly usable", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("main").getByRole("link", { name: "307-745-4106" })).toHaveAttribute("href", "tel:+13077454106");
    await expect(page.locator("main").getByRole("link", { name: "Laramiefirstbaptist@gmail.com" })).toHaveAttribute("href", "mailto:Laramiefirstbaptist@gmail.com");
  });

  test("keeps public internal links resolvable", async ({ page, request }) => {
    const routes = ["/", "/visit", "/about", "/missions-and-ministries", "/connect", "/contact", "/sermons", "/events", "/leadership", "/give", "/sermons/synthetic-sermon-preview"];
    const internalLinks = new Set<string>();

    for (const route of routes) {
      await page.goto(route);
      const hrefs = await page.locator("a[href]").evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
      for (const href of hrefs) {
        if (href?.startsWith("/") && !href.startsWith("//") && !href.startsWith("/.netlify/")) internalLinks.add(href.split("#")[0] ?? href);
      }
    }

    for (const href of internalLinks) {
      const response = await request.get(href);
      expect(response.ok(), href).toBe(true);
    }
  });
});

test.describe("M3 newcomer pages", () => {
  test.setTimeout(60_000);

  test("gives each newcomer route a clear primary heading", async ({ page }) => {
    const routes = [
      ["/visit", "Plan Your Visit"],
      ["/about", "About First Baptist Church"],
      ["/missions-and-ministries", "Loving our Neighbors through Mission and Ministries"],
      ["/connect", "Find your way in"],
      ["/contact", "We’d be glad to hear from you"],
    ] as const;

    for (const [route, heading] of routes) {
      await page.goto(route);
      await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
    }
  });

  test("keeps newcomer routes within the viewport on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });

    for (const route of ["/visit", "/about", "/missions-and-ministries", "/connect", "/contact"]) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(320);
    }
  });

  test("has no critical axe violations on newcomer routes", async ({ page }) => {
    for (const route of ["/visit", "/about", "/missions-and-ministries", "/connect", "/contact"]) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, route).toEqual([]);
    }
  });
});

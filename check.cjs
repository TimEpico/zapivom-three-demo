const { chromium, webkit } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await (process.env.WEBKIT ? webkit : chromium).launch(
    process.env.WEBKIT ? {} : { channel: "chrome" },
  );
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url());
  });
  const base = process.argv[2] || "http://127.0.0.1:8756/";
  await p.goto(base);
  await p.click("#gate [data-policy]");
  assert(
    await p
      .locator("#detail")
      .innerText()
      .then((t) => t.includes("4. Условие")),
  );
  await p.keyboard.press("Escape");
  await p.click("#no");
  await p.reload();
  assert(await p.isHidden("#yes"));
  await p.click("#no");
  await p.click("#yes");
  await p.reload();
  assert(await p.isHidden("#gate"));
  assert(!(await p.$("#stage canvas")));
  for (let [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [412, 915],
    [667, 375],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1600, 900],
  ]) {
    await p.setViewportSize({ width, height });
    const result = await p.evaluate(() => {
      const overlap = [];
      const links = [...document.querySelectorAll("header a,header button")]
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width);
      for (let i = 1; i < links.length; i++)
        if (links[i].left < links[i - 1].right - 1) overlap.push(i);
      for (const el of document.querySelectorAll('a[href^="#"]'))
        if (!document.querySelector(el.hash)) overlap.push(el.hash);
      return [document.documentElement.scrollWidth, overlap];
    });
    console.log(width, result);
    assert.deepEqual(result, [width, []]);
    if (width === 390) {
      await p.click("#burger");
      await p.click('nav a[href="#menu"]');
      assert(await p.isHidden("nav"));
    }
  }
  for (const [q, answer] of [
    ["цезраь", "Цезарь"],
    ["РЕШТИ", "Рёшти"],
    ["сёмг", "Сёмг"],
    ["тартар", "Тартар"],
    ["шЕйК", "шейк"],
    ["Guinness", "Гиннесс"],
  ]) {
    await p.fill("#query", q);
    assert(
      (await p.innerText("#results"))
        .toLowerCase()
        .includes(answer.toLowerCase()),
      q,
    );
  }
  await p.check("#hasPhoto");
  await p.selectOption("#sort", "1");
  assert((await p.locator("#results img").count()) > 0);
  await p.selectOption("#sort", "0");
  await p.click("#next");
  await p.click("#prev");
  const failed = await p.evaluate(async () => {
    const failures = [];
    const urls = new Set([
      ...all("img").map((el) => el.src),
      ...items.filter((x) => x.pic != null).map((x) => photoUrl(x.pic)),
      ...[12, 13, 14, 15, 16, 63, 118].map(photoUrl),
    ]);
    const queue = Array.from(urls);
    await Promise.all(
      Array.from({ length: 3 }, async () => {
        while (queue.length) {
          const img = new Image();
          img.src = queue.pop();
          try {
            await img.decode();
          } catch {
            failures.push(img.src);
          }
        }
      }),
    );
    return failures;
  });
  assert.deepEqual(failed, []);
  const count = await p.evaluate(() => {
    let count = 0;
    for (const button of all("[data-tab]")) {
      button.click();
      for (const option of [...cat.options]) {
        cat.value = option.value;
        cat.onchange();
        const buttons = all("#results button");
        if (buttons.length !== groups[+option.value].items.length)
          throw Error(option.text);
        for (const [j, b] of buttons.entries()) {
          b.click();
          if (
            $("#heading").textContent !== groups[+option.value].items[j].name ||
            !detail.innerText.includes("₽")
          )
            throw Error(b.innerText);
          $("#close").click();
          count++;
        }
      }
    }
    for (const b of all("#posters button,#days button,[data-book]")) {
      b.click();
      if (
        !detail.querySelector("img") ||
        !detail.querySelector('a[href^="tel:"]')
      )
        throw Error(b.textContent);
      $("#close").click();
    }
    return count;
  });
  assert.equal(count, 261);
  console.log("Cards", count, "errors", errors);
  assert.deepEqual(errors, []);
  await p.click("#loadmap");
  await p.waitForSelector("iframe");
  await p.waitForTimeout(2000);
  console.log(
    "map",
    p.frames().map((f) => f.url().slice(0, 100)),
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

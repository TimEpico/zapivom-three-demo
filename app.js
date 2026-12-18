document.addEventListener(
  "error",
  (event) => {
    const img = event.target;
    if (img instanceof HTMLImageElement && img.src && !img.dataset.retried) {
      img.dataset.retried = "1";
      setTimeout(
        () => {
          if (img.isConnected && !img.naturalWidth) img.src = img.src;
        },
        350 + Math.random() * 800,
      );
    }
  },
  true,
);
const photoUrl = (id) => "img/" + id + ".webp";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  gate = $("#gate"),
  modal = $("#modal"),
  detail = $("#detail"),
  cat = $("#category"),
  q = $("#query"),
  sorter = $("#sort");
const save = (value) => {
  try {
    localStorage.setItem("zpAge", value);
  } catch {}
};
let age;
try {
  age = localStorage.getItem("zpAge");
} catch {}
if (age !== "yes") gate.showModal();
gate.oncancel = (e) => e.preventDefault();
$("#yes").onclick = () => {
  save("yes");
  gate.close();
  age = "yes";
  window.dispatchEvent(new Event("admit"));
};
function decline() {
  save("no");
  $("#notice").textContent = "До 18 лет доступ к сайту закрыт.";
  $("#yes").hidden = true;
  $("#no").textContent = "Изменить ответ";
  $("#no").onclick = () => {
    save("");
    $("#yes").hidden = false;
    $("#no").textContent = "Мне нет 18";
    $("#notice").textContent = "Браузер запомнит ваш выбор.";
    $("#no").onclick = decline;
  };
}
$("#no").onclick = decline;
if (age === "no") decline();
all("[data-p]").forEach((x) => {
  x.loading =
    x.closest("#gate") || x.classList.contains("bg") ? "eager" : "lazy";
  x.src = photoUrl(x.dataset.p);
});
$("#burger").onclick = () =>
  $("#burger").setAttribute("aria-expanded", $("nav").classList.toggle("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#burger")) {
    $("nav").classList.remove("open");
    $("#burger").setAttribute("aria-expanded", "false");
  }
});
function show(title, html) {
  detail.innerHTML = '<h2 id="heading">' + title + "</h2>" + html;
  modal.showModal();
  modal.scrollTop = 0;
}
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
const phone =
  '<a class="gold call" href="tel:+79263600202">Позвонить +7 (926) 360-02-02</a>';
all("[data-book]").forEach(
  (x) =>
    (x.onclick = () => {
      show(
        "Бронирование столика",
        `<p>Посмотрите схему зала и выберите столик. Назовите администратору его номер, дату, время и число гостей. Администратор проверит, свободен ли столик, и подтвердит бронь по телефону.</p>
 ${phone}<a class="plan" href="img/118.webp" target="_blank" rel="noopener"><img src="img/118.webp" alt="Схема зала с номерами столиков">Увеличить схему ↗</a>`,
      );
    }),
);
all("[data-policy]").forEach(
  (x) =>
    (x.onclick = () =>
      show(
        "Файлы cookie",
        `<p>Демоверсия сохраняет ответ на вопрос о возрасте в браузере. Чтобы удалить ответ, очистите данные сайта. Карта Яндекса загружается по вашему запросу.</p><hr><h3>Политика использования файлов cookie на сайте ресторана</h3>${$("#policy").innerHTML}`,
      )),
);
$("#loadmap").onclick = () =>
  ($("#map").innerHTML =
    '<iframe title="Ресторан За ПивОм на Яндекс Картах" src="https://yandex.ru/map-widget/v1/?ll=37.549974%2C55.432809&oid=1252573324&ol=biz&z=17"></iframe>');
const specials = {
  27: "635 ₽ · 250 мл",
  28: "475 ₽ · 250 мл",
  25: "По 200 мл. Сливочное пиво от Гарри — 375 ₽, бельгийский пунш — 425 ₽. Фламандский глинтвейн, грог и гжанец — по 565 ₽.",
  26: "285 ₽ · 200 мл. Глинтвейн с клюквой, «Лесоруб», «Горячая вишня», «Целебный сбор» или цитрусовый пунш.",
  11: "Скидка 15% на заказы с собой. На деловые обеды скидка не действует.",
  0: "В день рождения ресторан даёт скидку 15% на блюда и напитки.",
  1: "За свои напитки нужно оплатить пробковый сбор. Сумму уточните у администратора.",
  75: 'По пятницам и субботам выступает группа «Чук и Гек». Музыкантам можно заказать песню. Уточните дату выступления по номеру с афиши <a href="tel:+79160885155">+7 (916) 088-51-55</a>.',
};
const lunches = [
  [
    "Рассольник со сметаной или овощной суп на прозрачном бульоне",
    "Свиной шницель или куриные биточки под сметанным соусом",
    "Гречка с луком или картофельное пюре с зеленью",
  ],
  [
    "Борщ с говядиной или грибной суп-пюре",
    "Бефстроганов из говядины или запечённая куриная голень",
    "Отварной картофель с зеленью или макароны с маслом",
  ],
  [
    "Куриный суп-лапша или гороховый суп с копчёностями",
    "Азу из говядины или шашлык из свинины",
    "Овощи в устричном соусе или обжаренные картофельные дольки",
  ],
  [
    "Норвежский суп со сливками или харчо с бараниной",
    "Котлеты из щуки или свинина в сырном тесте",
    "Спагетти с песто или картофельное пюре с зеленью",
  ],
  [
    "Суточные щи или сырный суп-пюре",
    "Жареная колбаса «Улитка» или куриная грудка под суфле",
    "Гречка с луком или картофель фри",
  ],
];
function dayMenu(id) {
  const [first, main, side] = lunches[id - 12];
  return `<h3>Салаты</h3><ul><li>Свежие овощи с растительным маслом, сметаной или майонезом</li><li>Сельдь под шубой с картофелем, свёклой, яйцом и майонезом</li><li>Отварной язык и говядина с пекинской капустой, дайконом и майонезом</li><li>Белокочанная капуста с битыми огурцами в маринаде</li></ul><h3>Супы</h3>${first}.<h3>Горячее</h3>${main}.<h3>Гарниры</h3>${side}.<p>Спросите у официанта, какой сегодня напиток.</p>`;
}
function poster(id, title, lunch) {
  let b = document.createElement("button");
  b.innerHTML =
    (lunch ? "" : '<img loading="lazy" src="' + photoUrl(id) + '" alt="">') +
    title;
  b.onclick = () => {
    show(
      (lunch ? "Деловой обед · " : "") + title,
      (lunch ? dayMenu(id) : "<p>" + specials[id] + "</p>") +
        '<img alt="' +
        title +
        '" src="' +
        photoUrl(id) +
        '"><p>Уточнить ' +
        (lunch ? "меню" : "сроки и условия") +
        " можно по телефону.</p>" +
        phone,
    );
    const photo = $("#detail img");
    const link = document.createElement("a");
    link.href = photo.src;
    link.target = "_blank";
    link.rel = "noopener";
    photo.replaceWith(link);
    link.append(photo, "Увеличить ↗");
  };
  $(lunch ? "#days" : "#posters").append(b);
}
["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"].forEach((x, i) =>
  poster(i + 12, x, true),
);
[27, 28, 25, 26, 11, 0, 1, 75].forEach((id, i) =>
  poster(
    id,
    [
      "Гранатовый сок",
      "Мандариновый сок",
      "Горячие алкогольные напитки",
      "Горячие безалкогольные напитки",
      "Скидка 15% навынос",
      "Скидка 15% в день рождения",
      "Можно со своим",
      "«Чук и Гек» по пятницам и субботам",
    ][i],
  ),
);
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^а-яa-z0-9]+/g, " ")
    .trim();
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a, b] = [b, a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    a.slice(i + (a.length === b.length)) === b.slice(i + 1) ||
    a.slice(i) === b[i + 1] + b[i] + b.slice(i + 2)
  );
}
const money = (n) => String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1 ") + " ₽";
const items = groups.flatMap((c, i) =>
  c.items.map((x) => ({
    ...x,
    i,
    key: norm(x.name + " " + c.name + " " + (x.kind || "") + " " + x.desc),
    cost: Math.min(...x.prices),
    price: x.prices
      .map(
        (n, j) =>
          money(n) + (x.units[j] ? " · " + x.units[j].replace(" ", " ") : ""),
      )
      .join("<br>"),
  })),
);
// The selection stays in this tab. The restaurant confirms availability by phone.
const kitchen = items.filter(x => x.i > 0 && x.i < 14);
const portions = kitchen.flatMap(x => x.prices.map((price, j) => ({
  dish: x, price, weight: x.units[j] || "",
  key: JSON.stringify([x.i, x.name, x.units[j], price]),
})));
const basket = new Map();
try {
  const saved = JSON.parse(sessionStorage.getItem("zpDishes") || "{}");
  for (const p of portions) {
    const n = saved[p.key];
    if (Number.isInteger(n) && n > 0 && n <= 99) basket.set(p, n);
  }
} catch {}

function controls(p) {
  const n = basket.get(p) || 0;
  const title = p.dish.name + " " + p.weight;
  return `<div class="quantity" data-portion="${portions.indexOf(p)}">
    <button aria-label="Убрать порцию — ${title}" data-step="-1" ${n ? "" : "disabled"}>−</button>
    <span>${n}</span>
    <button aria-label="Добавить порцию — ${title}" data-step="1" ${n===99 ? "disabled" : ""}>+</button>
  </div>`;
}
function dishPhoto(dish) {
  return dish.pic == null ? "" :
    `<img class="dish-photo" loading="lazy" src="${photoUrl(dish.pic)}" alt="${dish.name}">`;
}
// No network submission. Keep only the most recent receipt in this tab.
let receipt;
try {
  const data = sessionStorage.getItem("zpReceipt");
  if (typeof data === "string" && data) receipt = data;
} catch {}
function showReceipt() {
  show("Заказ сохранён", `<p>Это демоверсия. Заказ остался в этой вкладке. Ресторан его не получил.</p>
    <p class="receipt"></p><button id="forgetOrder">Удалить заказ и контактные данные</button>`);
  $(".receipt").textContent = receipt;
  $("#forgetOrder").onclick = () => {
    try { sessionStorage.removeItem("zpReceipt"); } catch {}
    receipt = null;
    openCart();
  };
}
function checkout() {
  if (!basket.size) return;
  const {sum,discount,due} = totals();
  const mode = away ? "С собой · Самовывоз с Революционного проспекта, 47/1" : "В ресторане";
  const summary = Array.from(basket, ([p,n]) => {
    return p.dish.name + (p.weight ? " · "+p.weight : "") + " × "+n+" — "+money(p.price*n);
  }).join("\n") + (away ? "\n\nБлюда · "+money(sum)+"\nСкидка 15% · −"+rubles(discount) : "") +
    "\nИтого · "+rubles(due);
  show("Оформление заказа", `
    <form id="orderForm">
      <label>Телефон<input type="tel" id="orderPhone" autocomplete="tel" required maxlength="24" placeholder="+7 (___) ___-__-__"></label>
      ${away ? '<label>Время самовывоза <span>по желанию</span><input id="pickup" type="time"></label>' : '<label>Номер столика <span>по желанию</span><input id="tableNo" maxlength="12"></label>'}
      <label>Комментарий <span>по желанию</span><textarea id="orderNote" rows="2" maxlength="400"></textarea></label>
      <p class="receipt"></p>
      <p class="demo-note">Демоверсия. Заказ и контакты сохранятся только в этой вкладке. Ресторан их не получит.</p>
      <button class="gold" type="submit">Оформить демозаказ</button>
    </form>`);
  $(".receipt").textContent = mode+"\n\n"+summary;
  const tel = $("#orderPhone");
  tel.oninput = () => tel.setCustomValidity("");
  $("#orderForm").insertAdjacentHTML("beforeend", '<button type="button" id="editCart">Вернуться в корзину</button>');
  $("#editCart").onclick = openCart;
  $("#orderForm").onsubmit = event => {
    event.preventDefault();
    const number = tel.value.trim().replace(/[\s()-]/g,"");
    if (!/^(?:\+7|7|8)?[0-9]{10}$/.test(number)) {
      tel.setCustomValidity("Укажите 10 цифр номера с кодом города или оператора, например +7 900 123-45-67.");
    }
    const extra = $(away ? "#pickup" : "#tableNo").value.trim();
    const destination = mode + (extra ? (away ? "\nК " : "\nСтолик ")+extra : "");
    if (!event.currentTarget.reportValidity()) return;
    const note = $("#orderNote").value.trim();
    receipt = destination+"\n"+tel.value.trim()+(note ? "\n"+note : "")+"\n\n"+summary;
    try {
      sessionStorage.setItem("zpReceipt", receipt);
      sessionStorage.removeItem("zpDishes");
    } catch {}
    basket.clear();
    renderBasket();
    showReceipt();
  };
};

function line(p, n) {
  return `<div class="portion">${dishPhoto(p.dish)}<div class="dish-info">${p.dish.name}
    <div class="weight">${money(p.price*n)}${p.weight ? " · "+(n>1 ? n+" × " : "")+p.weight : ""}</div></div>
    ${controls(p)}</div>`;
}
let away = false;
try { away = sessionStorage.getItem("zpService") === "away"; } catch {}
function totals() {
  let sum = 0, count = 0;
  for (const [p,n] of basket) {
    sum += n*p.price;
    count += n;
  }
  // Prices in the menu are whole rubles. Calculate the discount in kopecks.
  const discount = away ? sum*15 : 0;
  return { sum, count, discount, due: sum*100-discount };
}
const rubles = cents => (cents/100).toLocaleString("ru-RU", {
  minimumFractionDigits: cents%100 ? 2 : 0,
}).replace(/\s/g," ")+" ₽";

function openCart() {
  show("Корзина", $("#cartTemplate").innerHTML);
  $("#lastOrder").hidden = !receipt;
  $("#lastOrder").onclick = showReceipt;
  $("#checkout").onclick = checkout;
  $("#choose").onclick = () => {
    modal.close();
    const box = $("#results").getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 100) $("#menu").scrollIntoView();
  };
  $('#service input[value="'+(away ? "away" : "here")+'"]').checked = true;
  $("#service").onchange = e => {
    away = e.target.value === "away";
    try { sessionStorage.setItem("zpService", e.target.value); } catch {}
    renderBasket();
  };
  renderBasket();
}
function renderBasket() {
  const {sum,count,discount,due} = totals();
  $("#cartCount").textContent = count || "";
  $("#cartButton").setAttribute("aria-label","Корзина, порций "+count);
  for (const row of all(".menu-stepper")) {
    const n = basket.get(portions[row.dataset.index]) || 0;
    row.hidden = !n;
    row.querySelector(".in-cart").textContent = "В корзине · "+n;
    row.querySelector(".increase").disabled = n === 99;
  }
  for (const btn of all("[data-add]")) {
    btn.hidden = !!btn.parentElement.querySelector(".menu-stepper:not([hidden])");
  }
  if (!$("#basket")) return;
  $("#basket").innerHTML = Array.from(basket, ([p,n]) => line(p,n)).join("");
  $("#subtotal").innerHTML = !count ? "Корзина пока пуста. Выберите блюда в меню." :
    (away ? `<div>Блюда <span>${money(sum)}</span></div>
      <div>Скидка 15% <span>−${rubles(discount)}</span></div>` : "") +
    `<div class="due">Итого <span>${rubles(due)}</span></div>` +
    (away ? '<p>Самовывоз · Революционный проспект, 47/1<br>Скидка не действует на деловые обеды.</p>' : "");
  $("#checkout").hidden = !count;
  $("#choose").classList.toggle("gold", !count);
}
function setQuantity(p,n) {
  if (n>99) return openCart();
  if (n>0) basket.set(p,n);
  else basket.delete(p);
  try {
    sessionStorage.setItem("zpDishes", JSON.stringify(
      Object.fromEntries(Array.from(basket, ([portion,qty]) => [portion.key,qty]))
    ));
  } catch {}
  renderBasket();
  if (p.dish.prices.length > 1) ScrollTrigger.refresh();
}
detail.addEventListener("click", event => {
  const button = event.target.closest("[data-step]");
  if (!button) return;
  const index = button.parentElement.dataset.portion;
  const p = portions[index];
  setQuantity(p,(basket.get(p)||0)+Number(button.dataset.step));
  const pair = detail.querySelector(`[data-portion="${index}"]`);
  const next = pair?.querySelector(`[data-step="${button.dataset.step}"]:enabled`) ||
    pair?.querySelector("button:enabled") || $("#choose");
  next.focus({preventScroll:true});
});
$("#cartButton").onclick = openCart;
function orderDish(x) {
  const options = portions.filter(p => p.dish === x);
  const choice = options.length > 1 ? '<fieldset class="sizes"><legend>Порция</legend>'+
    options.map((p,i) => `<label><input type="radio" name="size" value="${i}" ${i===0?"checked":""}> ${p.weight} · ${money(p.price)}</label>`).join("")+'</fieldset>' : "";
  detail.insertAdjacentHTML("beforeend", choice+'<button class="gold to-order">В корзину</button>');
  $(".to-order").onclick = () => {
    const p = options[Number($('input[name="size"]:checked')?.value || 0)];
    setQuantity(p,(basket.get(p)||0)+1);
    openCart();
  };
}
renderBasket();

const filter = $("#hasPhoto");
function render() {
  const term = norm(q.value);
  let list = items.filter(
    (x) =>
      (!filter.checked || x.pic != null) &&
      (term
        ? term
            .split(" ")
            .every(
              (t) =>
                x.key.includes(t) || x.key.split(" ").some((w) => near(t, w)),
            )
        : x.i === +cat.value),
  );
  if (+sorter.value) list.sort((a, b) => (a.cost - b.cost) * sorter.value);
  let root = $("#results");
  root.replaceChildren();
  cat.disabled = !!term;
  $("#count").textContent =
    (term ? "Во всём меню · " : "") + "Найдено " + list.length;
  all("[data-tab]").forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      !term &&
        +b.dataset.tab === (+cat.value === 0 ? 0 : +cat.value < 14 ? 1 : 14),
    ),
  );
  if (!list.length)
    root.textContent = filter.checked
      ? "Попробуйте снять фильтр «С фотографией»."
      : "Ничего не нашли. Попробуйте другое название или ингредиент.";
  let lastKind = "";
  for (let x of list) {
    if (x.kind && !term && !+sorter.value && lastKind !== x.kind) {
      const heading = document.createElement("h3");
      heading.textContent = lastKind = x.kind;
      root.append(heading);
    }
    const b = document.createElement("button"),
      img =
        x.pic == null
          ? ""
          : '<img class="' +
            (x.i === 0 ? "brand" : "") +
            '" loading="lazy" src="' +
            photoUrl(x.pic) +
            '" alt="">';
    b.innerHTML = img + "<div>" + x.name + "</div><span>" + x.price + "</span>";
    b.onclick = () => {
      show(
        x.name,
        img +
          "<strong>" +
          x.price +
          '</strong><p class="description">' +
          x.desc +
          "</p><div>" +
          (x.kind || groups[x.i].name) +
          "</div>",
      );
      if (kitchen.includes(x)) orderDish(x);
    };
    if (!kitchen.includes(x)) {
      root.append(b);
      continue;
    }
    const card = document.createElement("article");
    const actions = document.createElement("div");
    actions.className = "card-actions";
    const options = portions.filter(p => p.dish === x);
    const add = document.createElement("button");
    add.dataset.add = kitchen.indexOf(x);
    add.textContent = options.length > 1 ? "Выбрать порцию" : "+ В корзину";
    add.onclick = () => {
      if (options.length > 1) return b.click();
      setQuantity(options[0],1);
      actions.querySelector(".increase").focus({preventScroll:true});
    };
    actions.append(add);
    for (const p of options) {
      const row = document.createElement("div");
      row.className = "menu-stepper";
      row.dataset.index = portions.indexOf(p);
      const title = x.name + " " + p.weight;
      if (options.length > 1) {
        const size = document.createElement("span");
        size.textContent = p.weight;
        row.append(size);
      }
      const view = document.createElement("button");
      view.className = "in-cart";
      view.onclick = openCart;
      row.append(view);
      for (const delta of [-1,1]) {
        const step = document.createElement("button");
        step.className = delta > 0 ? "increase" : "decrease";
        step.textContent = delta > 0 ? "+" : "−";
        step.setAttribute("aria-label", (delta > 0 ? "Добавить порцию — " : "Убрать порцию — ")+title);
        step.onclick = () => {
          setQuantity(p,(basket.get(p)||0)+delta);
          if (row.hidden || step.disabled) {
            (actions.querySelector(".menu-stepper:not([hidden]) .decrease") || add).focus({preventScroll:true});
          }
        };
        row.append(step);
      }
      actions.append(row);
    }
    card.append(b,actions);
    root.append(card);
  }
  renderBasket();
  ScrollTrigger.refresh();
}
filter.onchange = render;
function tab(t) {
  q.value = "";
  filter.checked = false;
  cat.replaceChildren();
  groups.forEach((g, i) => {
    if ((i === 0 ? 0 : i < 14 ? 1 : 14) === t) cat.add(new Option(g.name, i));
  });
  all("[data-tab]").forEach((b) =>
    b.setAttribute("aria-pressed", +b.dataset.tab === t),
  );
  render();
}
all("[data-tab]").forEach((b) => (b.onclick = () => tab(+b.dataset.tab)));
q.oninput = sorter.onchange = render;
cat.onchange = () => {
  filter.checked = false;
  render();
};
gsap.registerPlugin(ScrollTrigger);
tab(1);
// Old local delivery bookmarks now lead to the main menu.
if (location.hash === "#delivery") {
  history.replaceState(null, "", "#menu");
  window.addEventListener("load", () => $("#menu").scrollIntoView({behavior:"instant"}));
}
let motion = !matchMedia("(prefers-reduced-motion: reduce),(max-height:545px)")
  .matches;
let journey = { p: 0, intro: 0 },
  low =
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4;
if (low) motion = false;
if (!motion) document.body.classList.add("still");
if (motion) {
  document.body.classList.add("cinema");
  gsap
    .timeline({
      scrollTrigger: {
        trigger: "#track",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.28,
        invalidateOnRefresh: true,
      },
    })
    .to(journey, { p: 1, duration: 1, ease: "none" }, 0)
    .to(
      ".copy",
      { yPercent: -76, clipPath: "inset(0 0 100% 0)", duration: 0.4 },
      0,
    )
    .to(".bottom", { y: 150, duration: 0.32 }, 0)
    .to(
      "#stage",
      {
        scale: 2.22,
        xPercent: () => (innerWidth < 681 ? -5 : -38),
        yPercent: () => (innerWidth < 681 ? -36 : 0),
        duration: 0.56,
        ease: "power1.inOut",
      },
      0,
    )
    .to("#foam", { yPercent: -94, duration: 0.34, ease: "power2.inOut" }, 0.61)
    .fromTo(
      "#catalog",
      { y: () => innerHeight * 0.72 },
      { y: 0, duration: 0.2, ease: "power1.out" },
      0.8,
    );
  gsap.to(".wide img", {
    yPercent: -20,
    ease: "none",
    scrollTrigger: {
      trigger: ".wide",
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });
  for (let el of ["#lunch", "#posters", ".pair", ".arrival"]) {
    gsap.from(el, {
      clipPath: "inset(0 0 32% 0)",
      y: 36,
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "top 55%",
        scrub: true,
      },
    });
  }
}
function usePhoto() {
  document.body.classList.add("still");
  document.body.classList.remove("cinema");
  for (const trigger of ScrollTrigger.getAll())
    if (trigger.trigger === $("#track")) trigger.kill(true);
  ScrollTrigger.refresh();
}
function start() {
  if (motion)
    import($("#stage").dataset.scene)
      .then((m) => m.scene({ $, journey, gate, modal, usePhoto }))
      .catch(() => usePhoto());
  if (motion) gsap.to(journey, { intro: 1, duration: 2.6, ease: "power2.out" });
  else journey.intro = 1;
}
if (!gate.open) start();
else window.addEventListener("admit", start, { once: true });
function paintFoam() {
  const canvas = $("#foam"),
    ctx = canvas.getContext("2d");
  canvas.width = 1280;
  canvas.height = 1000;
  const edge = (x) =>
    114 +
    27 * Math.sin(x * 0.008) +
    13 * Math.cos(x * 0.023) +
    4 * Math.sin(x * 0.097) +
    2 * Math.cos(x * 0.31);
  const g = ctx.createLinearGradient(0, 60, 0, 530);
  g.addColorStop(0, "#fffae8");
  g.addColorStop(0.24, "#f8e6bf");
  g.addColorStop(1, "#fff3d4");
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x++) ctx.lineTo(x, edge(x));
  ctx.lineTo(1280, 1000);
  ctx.lineTo(0, 1000);
  ctx.fill();
  for (let i = 0; i < 42000; i++) {
    const x = Math.random() * 1280,
      y = Math.random() ** 2 * 380,
      r = 0.25 + Math.random() ** 5 * 3.4;
    ctx.fillStyle = i % 3 ? "#fff" : "#c2863d";
    ctx.globalAlpha = (1 - y / 380) * 0.29;
    ctx.beginPath();
    ctx.arc(x, edge(x) + y, r, 0, 7);
    ctx.fill();
  }
}
if (motion) requestAnimationFrame(paintFoam);
const gallery = [
  [48, "Столики в зале"],
  [38, "Колбаски на гриле"],
  [52, "Пиво у барной стойки"],
  [64, "Диваны в зале"],
  [63, "Пивные кружки"],
  [69, "Барная стойка"],
];
let current = 0;
function slide(delta) {
  current = (current + delta + gallery.length) % gallery.length;
  all(".pair img").forEach((img, i) => {
    const [id, title] = gallery[(current + i) % gallery.length];
    img.src = photoUrl(id);
    img.alt = title;
  });
  $("#caption").textContent = gallery[current][1];
}
$("#prev").onclick = () => slide(-1);
$("#next").onclick = () => slide(1);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("nav").classList.contains("open")) {
    $("#burger").click();
    $("#burger").focus();
  }
});

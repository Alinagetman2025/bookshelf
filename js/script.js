const $ = (i) => document.getElementById(i);
let books =
  "Идиот|Мастер и Маргарита|Джейн Эйр|Дюна|Обломов|Анна Каренина|Война и мир|Преступление и наказание|Евгений Онегин|Мёртвые души|Отцы и дети|Герой нашего времени|Вишнёвый сад|Собачье сердце|Доктор Живаго|Тихий Дон|Белые ночи|Капитанская дочка|Гордость и предубеждение|Грозовой перевал|Маленький принц|1984|О дивный новый мир|Убить пересмешника|Великий Гэтсби|Три товарища|Сто лет одиночества|Над пропастью во ржи|Портрет Дориана Грея|Дракула|Франкенштейн|Маленькие женщины|Хоббит|Властелин колец|Гарри Поттер|Шерлок Холмс|Дон Кихот|Старик и море|Фауст|Гамлет"
    .split("|")
    .map((t, i) => [
      t,
      ["прочитано", "читаю", "не прочитано"][i % 3],
      ["Хочется перечитать.", "Закладка на середине.", "Ждёт своей очереди."][
        i % 3
      ],
    ]);
const col = [
  "#AA1C1A",
  "#CFE7F3",
  "#e8a33d",
  "#2f6f5e",
  "#d9577a",
  "#2d4f9e",
  "#F8FAED",
  "#7a4a9e",
  "#e2622f",
].map((c) => [c, /CFE7F3|F8FAED|e8a33d/.test(c) ? "#181715" : "#F8FAED"]);
books.splice(-2, 2);
const statue = `<div class="statue" aria-label="Статуэтка следит за курсором"><svg viewBox="0 0 120 180" fill="#d9cdb4"><path d="M10 180q5-55 50-58 45 3 50 58z"/><rect x="47" y="98" width="26" height="30"/><ellipse cx="60" cy="66" rx="34" ry="43"/><path d="M24 62q-6-52 36-48 44-4 37 50-8-28-20-30-22 14-53 28z" fill="#bfb096"/><g fill="#fff"><ellipse cx="47" cy="68" rx="9" ry="6"/><ellipse cx="74" cy="68" rx="9" ry="6"/></g><g fill="#181715"><circle class="eye" cx="47" cy="68" r="3.5"/><circle class="eye" cx="74" cy="68" r="3.5"/></g><path d="M60 72l-4 16h7M50 99q10 5 20 0" fill="none" stroke="#8d7f66" stroke-width="2"/></svg></div>`;
// Расстановка: h = стопка, v = стоящие книги, строка = украшение
const PLAN = [
  [
    ["h", 3],
    ["h", 3],
    ["h", 3],
  ],
  [["v", 6], statue, ["v", 4]],
  [
    ["h", 3],
    ["h", 3],
  ],
  [
    ["v", 3],
    ["h", 4],
  ],
  [
    ["h", 3],
    ["v", 3],
  ],
];
const tone = [
  "#6e1f1b",
  "#1f3a34",
  "#1d2a4a",
  "#d8c9a8",
  "#8a5a1f",
  "#4a1f3a",
  "#23201d",
  "#AA1C1A",
  "#CFE7F3",
];
function draw() {
  let n = 0;
  const book = (i, flat) => {
    const b = books[i],
      e = document.createElement("button");
    e.className = "book" + (flat ? " lay" : "");
    e.dataset.i = i;
    e.textContent = b[0];
    e.style.background = tone[i % 9];
    e.style.color = /d8c9a8|CFE7F3/.test(tone[i % 9]) ? "#181715" : "#F8FAED";
    e.onclick = () => ($("note").textContent = `«${b[0]}», ${b[1]}. ${b[2]}`);
    return e;
  };
  const rows = PLAN.map((plan) => {
    const row = document.createElement("div");
    row.className = "plank";
    plan.forEach((p) => {
      if (typeof p == "string") {
        if (p[0] == "<") row.insertAdjacentHTML("beforeend", p);
        else {
          const d = document.createElement("span");
          d.className = "decor";
          d.textContent = p;
          row.append(d);
        }
        return;
      }
      const g = document.createElement("div");
      g.className = p[0] == "h" ? "pile" : "stand";
      for (let k = 0; k < p[1] && n < books.length; k++)
        g.append(book(n++, p[0] == "h"));
      row.append(g);
    });
    return row;
  });
  if (n < books.length) {
    const row = document.createElement("div");
    row.className = "plank extra";
    while (n < books.length) row.append(book(n++));
    rows.push(row);
  }
  $("shelf").replaceChildren(...rows);
}
addEventListener("pointermove", (e) =>
  document.querySelectorAll(".statue .eye").forEach((c) => {
    const r = c.ownerSVGElement.getBoundingClientRect(),
      dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height * 0.38),
      d = Math.hypot(dx, dy) || 1;
    c.style.translate = (dx / d) * 4.5 + "px " + (dy / d) * 2.5 + "px";
  }),
);
draw();
const sh = $("shelf");
let drag = null,
  moved = false;
const at = (e) =>
  document.elementFromPoint(e.clientX, e.clientY)?.closest(".book");
function move_(from, to) {
  books.splice(to, 0, books.splice(from, 1)[0]);
  draw();
  sh.classList.add("still");
}
const idx = (el) =>
  el.dataset && el.dataset.i !== undefined ? +el.dataset.i : -1;
sh.onpointerdown = (e) => {
  const b = e.target.closest(".book");
  moved = false;
  if (!b || (e.pointerType == "touch" && !$("touch").checked)) return;
  drag = { b, x: e.clientX, y: e.clientY };
};
addEventListener("pointermove", (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!moved && Math.hypot(dx, dy) < 6) return;
  moved = true;
  sh.classList.add("still");
  drag.b.classList.add("drag");
  drag.b.style.translate = dx + "px " + dy + "px";
});
function end(e) {
  if (!drag) return;
  const b = drag.b,
    t = moved && e.type == "pointerup" && at(e);
  drag = null;
  b.classList.remove("drag");
  b.style.translate = "";
  if (t && t !== b) move_(idx(b), idx(t));
}
addEventListener("pointerup", end);
addEventListener("pointercancel", end);
sh.addEventListener(
  "click",
  (e) => {
    if (moved) {
      e.stopPropagation();
      moved = false;
    }
  },
  true,
);
sh.onkeydown = (e) => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key],
    i = idx(e.target),
    j = i + d;
  if (!d || i < 0 || j < 0 || j >= books.length) return;
  e.preventDefault();
  move_(i, j);
  sh.querySelector(`[data-i="${j}"]`).focus();
};
$("touch").onchange = (e) => sh.classList.toggle("touch", e.target.checked);
$("find").onclick = () => {
  const q = $("q").value.trim().toLowerCase();
  const f = q && books.find((b) => b[0].toLowerCase().includes(q));
  $("res").textContent = !q
    ? "Введите название."
    : f
      ? `Да, «${f[0]}» уже на полке: ${f[1]}.`
      : "Такой книги на полке нет.";
};
$("add").onclick = () => {
  const v = $("new").value.trim();
  if (v) {
    books.push([v, "не прочитано", "Отзыва пока нет."]);
    $("new").value = "";
    draw();
  }
};
const woods = ["#8a5a3c", "#c49a6c", "#CFE7F3", "#AA1C1A"];
let w = 0;
$("wood").onclick = () => $("case").style.setProperty("--w", woods[++w % 4]);
$("sort").onclick = () => {
  books.sort((a, b) => a[0].localeCompare(b[0], "ru"));
  draw();
};
const fields = ["name", "mail", "fb", "fa", "cnt"];
const fill = () =>
  fields.forEach(
    (f) =>
      (document.querySelector(`[data-f=${f}]`).textContent =
        $(f).value.trim() || (f == "cnt" ? "0" : "—")),
  );
fields.forEach((f) => ($(f).oninput = fill));
$("make").onclick = () => {
  const m = $("mail");
  if (!m.value.trim() || !m.checkValidity()) {
    $("out").textContent = "Введите почту в формате name@example.com.";
    m.focus();
    return;
  }
  fill();
  $("out").textContent = "Билет готов.";
};
$("no").onclick = () => {
  fields.forEach((f) => ($(f).value = ""));
  fill();
  $("out").textContent = "Хорошо, билет не создан.";
};
const walk = document.querySelector(".walk"),
  track = document.querySelector(".track");
function move() {
  const r = walk.getBoundingClientRect(),
    p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  track.style.transform = `translateX(${-p * Math.max(0, track.scrollWidth - innerWidth)}px)`;
}
addEventListener("scroll", move, { passive: true });
addEventListener("resize", move);
move();
const io = new IntersectionObserver(
  (a) => a.forEach((e) => e.isIntersecting && e.target.classList.add("show")),
  { threshold: 0.15 },
);
document.querySelectorAll("section").forEach((e) => io.observe(e));
(() => {
  const R = (a, b) => a + Math.random() * (b - a),
    P = [
      ["#CFE7F3", "#AA1C1A", "#181715"],
      ["#F8FAED", "#AA1C1A", "#181715"],
      ["#181715", "#CFE7F3", "#F8FAED"],
      ["#AA1C1A", "#F8FAED", "#181715"],
    ];
  const dot = (x, y, r, f) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
    path = (d, f, s = "none") =>
      `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="3"/>`,
    many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const B = [
    [
      "Дюна",
      (a, b) =>
        dot(R(50, 150), R(50, 100), R(22, 40), a) +
        many(3, (i) =>
          path(
            `M0 ${170 + i * 35}Q${R(40, 160)} ${110 + i * 45} 200 ${180 + i * 35}V300H0Z`,
            i % 2 ? a : b,
          ),
        ),
    ],
    [
      "Белые ночи",
      (a, b) =>
        dot(R(50, 150), 60, 26, a) +
        many(20, () => dot(R(0, 200), R(0, 140), 1.5, a)) +
        path("M0 210Q100 130 200 210V235Q100 160 0 235Z", b) +
        many(5, (i) => path(`M${20 + i * 40} ${R(245, 285)}h24`, "none", a)),
    ],
    [
      "Старик и море",
      (a, b) =>
        dot(R(40, 160), 70, 30, a) +
        many(5, (i) =>
          path(
            `M0 ${170 + i * 28}q25 ${-R(8, 24)} 50 0t50 0t50 0t50 0V300H0Z`,
            i % 2 ? a : b,
          ),
        ) +
        path("M70 170h60l-12 16H82ZM100 170V115l28 45Z", b),
    ],
    [
      "Вишнёвый сад",
      (a, b) =>
        path("M0 250h200v50H0Z", b) +
        many(3, (i) => {
          const x = 35 + i * 65,
            y = R(110, 170);
          return (
            path(`M${x} 255V${y}`, "none", b) +
            many(35, () => dot(x + R(-30, 30), y + R(-35, 30), R(3, 8), a))
          );
        }),
    ],
    [
      "Анна Каренина",
      (a, b) =>
        dot(100, R(90, 130), R(14, 24), a) +
        path("M92 140L10 300M108 140L190 300", "none", b) +
        many(6, (i) =>
          path(`M${86 - i * 13} ${155 + i * 25}h${28 + i * 26}`, "none", b),
        ) +
        many(40, () => dot(R(0, 200), R(0, 250), R(1, 3), a)),
    ],
    [
      "Грозовой перевал",
      (a, b) =>
        path(`M0 220Q${R(50, 110)} 110 200 200V300H0Z`, b) +
        path("M120 165v-30l18-16 18 16v30Z", a) +
        many(9, () => {
          const y = R(20, 140);
          return path(`M${R(0, 80)} ${y}q50 ${-R(5, 30)} 110 0`, "none", a);
        }),
    ],
  ];
  // ВАШИ КАРТИНКИ: во вторые кавычки впишите имя файла, например ["Дюна","card1.jpg"].
  // Пока кавычки пустые, на карте остаётся временный рисунок. Формат карты 2:3.
  const CARDS = [
    ["Дюна", ""],
    ["Белые ночи", ""],
    ["Старик и море", ""],
    ["Вишнёвый сад", ""],
    ["Анна Каренина", ""],
    ["Грозовой перевал", ""],
    ["Идиот", ""],
    ["Мастер и Маргарита", ""],
    ["Джейн Эйр", ""],
    ["Обломов", ""],
    ["Хоббит", ""],
    ["1984", ""],
    ["Фауст", ""],
    ["Гамлет", ""],
    ["Дракула", ""],
    ["Маленький принц", ""],
  ];
  const g = $("gen"),
    cards = CARDS.map(([t, src], n) => {
      const c = document.createElement("button"),
        [bg, a, b] = P[n % 4];
      const art = () =>
        (c.innerHTML = `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="300" fill="${bg}"/>${B[n % B.length][1](a, b)}</svg><span>${t}</span>`);
      if (src) {
        c.innerHTML = `<img alt="" src="${src}"><span>${t}</span>`;
        c.firstChild.onerror = art;
      } else art();
      g.append(c);
      return c;
    });

  const show = (c) =>
    g.scrollTo({
      left: c.offsetLeft - g.offsetLeft - (g.clientWidth - c.offsetWidth) / 2,
      behavior: "smooth",
    });
  $("prev").onclick = () => g.scrollBy({ left: -240, behavior: "smooth" });
  $("next").onclick = () => g.scrollBy({ left: 240, behavior: "smooth" });
  let at = 0;
  const mine = new Set();
  $("spin").onclick = () => {
    if (!pay()) {
      $("win").textContent =
        "Не хватает закладок: ответьте на вопрос или добавьте книгу.";
      return;
    }
    const btn = $("spin");
    btn.disabled = true;
    $("win").textContent = "Барабан крутится…";
    const win = Math.floor(R(0, cards.length)),
      steps = matchMedia("(prefers-reduced-motion:reduce)").matches
        ? 0
        : cards.length * 3 + ((win - at + cards.length) % cards.length);
    let k = 0;
    const lit = (n) =>
      cards.forEach((c, i) => c.classList.toggle("lit", i === n));
    (function tick() {
      if (k < steps) {
        k++;
        const n = (at + k) % cards.length;
        lit(n);
        show(cards[n]);
        setTimeout(tick, 60 + 260 * (k / steps) ** 3);
        return;
      }
      at = win;
      lit(win);
      show(cards[win]);
      const t = cards[win].querySelector("span").textContent,
        dup = mine.has(t);
      mine.add(t);
      $("win").textContent = dup
        ? `Выпала «${t}»: такая уже есть.`
        : `Вы выиграли карту «${t}»!`;
      $("mine").textContent = "Моя коллекция: " + [...mine].join(", ");
      btn.disabled = false;
    })();
  };
})();

// Свои стикеры: положите sticker1.png … sticker6.png рядом со страницей. Без них работают нарисованные.
(() => {
  const cover = $("cover"),
    svg = (b) =>
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="#181715" stroke-width="3" stroke-linejoin="round">${b}</svg>`,
      );
  const pics = [
    '<path d="M50 5l12 30 33 3-25 22 8 33-28-18-28 18 8-33L5 38l33-3z" fill="#CFE7F3"/>',
    '<path d="M50 88C-20 45 20-5 50 28 80-5 120 45 50 88z" fill="#F8FAED"/>',
    '<path d="M28 5h44v90L50 74 28 95z" fill="#CFE7F3"/>',
    '<path d="M5 22q25-12 45 4 20-16 45-4v60q-25-10-45 4-20-14-45-4zM50 26v60" fill="#F8FAED"/>',
    '<circle cx="50" cy="50" r="44" fill="#181715" stroke="#F8FAED"/><circle cx="50" cy="38" r="13" fill="#F8FAED"/><path d="M26 76q24-40 48 0z" fill="#F8FAED"/>',
    '<rect x="4" y="30" width="92" height="40" rx="20" fill="#F8FAED"/><text x="50" y="58" text-anchor="middle" font-family="monospace" font-size="24" fill="#AA1C1A" stroke="none">ДУШУ</text>',
  ].map(svg);
  pics.forEach((_, k) => {
    const t = new Image();
    t.onload = () => (pics[k] = t.src);
    t.src = `sticker${k + 1}.png`;
  });
  let n = 0,
    lx = 0,
    ly = 0;
  function drop(e) {
    const b = cover.getBoundingClientRect(),
      i = new Image();
    i.src = pics[n++ % pics.length];
    i.alt = "";
    i.draggable = false;
    i.style.left = ((e.clientX - b.left) / b.width) * 100 + "%";
    i.style.top = ((e.clientY - b.top) / b.height) * 100 + "%";
    i.style.rotate = Math.random() * 50 - 25 + "deg";
    cover.append(i);
    lx = e.clientX;
    ly = e.clientY;
    const all = cover.querySelectorAll("img");
    if (all.length > 60) all[0].remove();
  }
  cover.addEventListener("pointerdown", drop);
  cover.addEventListener("pointermove", (e) => {
    if (Math.hypot(e.clientX - lx, e.clientY - ly) > 55) drop(e);
  });
})();

(() => {
  const m = $("mark"),
    f = () => {
      const h = document.documentElement.scrollHeight - innerHeight,
        p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 1;
      m.style.height = `calc(${p} * (100% - 30px))`;
      m.firstChild.textContent = p > 0.99 ? "конец" : Math.round(p * 100) + "%";
    };
  addEventListener("scroll", f, { passive: true });
  addEventListener("resize", f);
  f();
})();

(() => {
  let bal = 1,
    books = 0;
  const set = (n) => {
    bal += n;
    $("bal").textContent = bal;
  };
  window.pay = () => bal > 0 && (set(-1), true);
  const add = $("add").onclick;
  $("add").onclick = () => {
    const v = $("new").value.trim();
    add();
    if (v && books < 5) {
      books++;
      set(1);
      $("res").textContent = "Книга добавлена: +1 закладка.";
    }
  };
  [
    [
      "Кто написал «Мастера и Маргариту»?",
      ["Гоголь", "Булгаков", "Набоков"],
      1,
    ],
    [
      "Где живёт Шерлок Холмс?",
      ["Бейкер-стрит", "Даунинг-стрит", "Эбби-роуд"],
      0,
    ],
    ["Кто написал «Дюну»?", ["Брэдбери", "Азимов", "Герберт"], 2],
    ["Кто написал «Идиота»?", ["Достоевский", "Толстой", "Чехов"], 0],
    ["Как зовут героя «Хоббита»?", ["Фродо", "Бильбо", "Сэм"], 1],
    ["Кто написал «1984»?", ["Хаксли", "Уэллс", "Оруэлл"], 2],
  ].forEach(([q, a, ok], n) => {
    const c = document.createElement("div");
    c.className = "qc";
    c.tabIndex = 0;
    let done = false;
    c.innerHTML = `<small>Вопрос ${n + 1} из 6</small><p>${q}</p><div class="row"></div>`;
    const res = c.lastChild;
    const front = () =>
      [...$("quiz").children].forEach((x) =>
        x.classList.toggle("front", x === c),
      );
    c.onclick = front;
    c.addEventListener("focusin", front);
    c.children[2].append(
      ...a.map((t, i) => {
        const o = document.createElement("button");
        o.textContent = t;
        o.onclick = () => {
          if (done) return;
          if (i !== ok) {
            res.textContent = "Не совсем. Попробуйте ещё.";
            return;
          }
          done = true;
          set(1);
          res.textContent = "Верно! +1 закладка.";
        };
        return o;
      }),
    );
    $("quiz").append(c);
  });
  document
    .querySelectorAll(".flip")
    .forEach(
      (b) =>
        (b.onclick = () =>
          b.setAttribute(
            "aria-pressed",
            b.getAttribute("aria-pressed") != "true",
          )),
    );
  $("worm").onclick = () =>
    ($("say").textContent = "В нашем сервисе ваши книги никто не съест)");
  // много книг на бегущей полке
  const t = document.querySelector(".track"),
    names =
      "Идиот,Дюна,Эмма,Солярис,Лолита,Фауст,Обломов,Хоббит,Демиан,Чума,Замок,Степной волк,Бесы,Улисс,Мы,Нос,Ася,Игрок".split(
        ",",
      ),
    c = [
      "#AA1C1A",
      "#CFE7F3",
      "#e8a33d",
      "#2f6f5e",
      "#d9577a",
      "#2d4f9e",
      "#F8FAED",
      "#7a4a9e",
      "#e2622f",
    ];
  [...t.querySelectorAll("b")].forEach((tag, g) => {
    for (let k = 0; k < 5; k++) {
      const n = g * 5 + k,
        e = document.createElement("em"),
        bg = c[n % c.length];
      e.textContent = names[n % names.length];
      e.style.cssText = `background:${bg};color:${/CFE7F3|F8FAED|e8a33d/.test(bg) ? "#181715" : "#F8FAED"};height:${220 + ((n * 47) % 130)}px;width:${34 + ((n * 13) % 34)}px;rotate:${n % 11 == 7 ? 8 : 0}deg`;
      tag.before(e);
    }
  });
})();
dispatchEvent(new Event("resize"));

document
  .querySelectorAll(".pin")
  .forEach((b) => (b.onclick = () => ($("shop").textContent = b.dataset.i)));
document
  .querySelectorAll(".photo,.pull")
  .forEach(
    (b) =>
      (b.onclick = () =>
        b.setAttribute(
          "aria-expanded",
          b.getAttribute("aria-expanded") != "true",
        )),
  );
$("pages").oninput = (e) => {
  const n = +e.target.value;
  document
    .querySelectorAll(".tier")
    .forEach((t, i) => t.classList.toggle("on", n >= [300, 1500, 5000][i]));
  $("rank").textContent =
    "Рейтинг: " +
    (n >= 5000
      ? "хранитель библиотеки"
      : n >= 1500
        ? "книжный червь"
        : n >= 300
          ? "читатель"
          : "новичок") +
    "";
};

(() => {
  const f = document.querySelector("footer"),
    d = document.createElement("div");
  d.className = "vibe";
  d.innerHTML =
    "<button type=button>[ добавить вайб ]</button><button type=button>[ удалить вайб ]</button>";
  f.before(d);
  const cols = ["#AA1C1A", "#CFE7F3", "#F8FAED", "#181715"];
  d.children[0].onclick = () => {
    for (let i = 0; i < 6; i++) {
      const e = document.createElement("i");
      e.className = "vb";
      e.style.cssText = `left:${Math.random() * 90}vw;top:${Math.random() * 80}vh;rotate:${Math.random() * 60 - 30}deg;background:${cols[i % 4]}`;
      document.body.append(e);
    }
  };
  d.children[1].onclick = () =>
    document.querySelectorAll(".vb").forEach((e) => e.remove());
})();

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
function draw() {
  $("shelf").replaceChildren(
    ...books.map((b, i) => {
      const e = document.createElement("button");
      e.className = "book";
      e.textContent = b[0];
      const c = col[i % 9];
      e.style.background = c[0];
      e.style.color = c[1];
      e.onclick = () => ($("note").textContent = `«${b[0]}», ${b[1]}. ${b[2]}`);
      return e;
    }),
  );
}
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
const idx = (el) => [...sh.children].indexOf(el);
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
  sh.children[j].focus();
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
  $("out").textContent = "Билет готов (демо).";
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

(() => {
  const STICKERS = [
    "sticker1.png",
    "sticker2.png",
    "sticker3.png",
    "sticker4.png",
    "sticker5.png",
    "sticker6.png",
  ];
  const cover = $("cover"),
    tray = $("tray");
  let on = null,
    d = false;
  const pick = (i) => {
    on?.classList.remove("on");
    on = i;
    i?.classList.add("on");
  };
  const turn = () => (on.style.transform = `rotate(${on.r}deg) scale(${on.k})`);
  function place(src) {
    const i = new Image();
    i.src = src;
    i.alt = "Наклейка";
    i.tabIndex = 0;
    i.draggable = false;
    i.k = 1;
    i.r = 0;
    i.style.left = "50%";
    i.style.top = "55%";
    i.onfocus = () => pick(i);
    i.onpointerdown = (e) => {
      e.preventDefault();
      pick(i);
      d = true;
      i.setPointerCapture(e.pointerId);
    };
    i.onpointermove = (e) => {
      if (!d || on !== i) return;
      const b = cover.getBoundingClientRect(),
        c = (v) => Math.min(100, Math.max(0, v)) + "%";
      i.style.left = c(((e.clientX - b.left) / b.width) * 100);
      i.style.top = c(((e.clientY - b.top) / b.height) * 100);
    };
    i.onpointerup = i.onpointercancel = () => (d = false);
    i.onkeydown = (e) => {
      const m = {
        ArrowLeft: ["left", -3],
        ArrowRight: ["left", 3],
        ArrowUp: ["top", -3],
        ArrowDown: ["top", 3],
      }[e.key];
      if (m) {
        e.preventDefault();
        i.style[m[0]] = parseFloat(i.style[m[0]]) + m[1] + "%";
      }
    };
    cover.append(i);
    pick(i);
  }
  function add(src) {
    const b = document.createElement("button"),
      i = new Image();
    i.src = src;
    i.alt = "Наклеить";
    b.append(i);
    b.onclick = () => place(src);
    tray.append(b);
  }
  STICKERS.forEach((src, n) => {
    const b = document.createElement("button"),
      i = new Image();
    b.textContent = n + 1;
    b.setAttribute("aria-label", "Место для наклейки " + (n + 1));
    let url = "";
    const set = (u) => {
      url = u;
      i.src = u;
    };
    i.alt = "Наклейка " + (n + 1);
    i.onload = () => b.replaceChildren(i);
    const f = document.createElement("input");
    f.type = "file";
    f.accept = "image/*";
    f.onchange = () => f.files[0] && set(URL.createObjectURL(f.files[0]));
    b.onclick = () => (i.complete && i.naturalWidth ? place(url) : f.click());
    set(src);
    $("base").append(b);
  });
  $("files").onchange = (e) => {
    [...e.target.files].forEach((f) => add(URL.createObjectURL(f)));
    e.target.value = "";
    $("sh").textContent = "Нажмите на картинку, чтобы наклеить её на обложку.";
  };
  document.querySelectorAll("[data-s],[data-r]").forEach(
    (b) =>
      (b.onclick = () => {
        if (!on) return;
        on.k *= +b.dataset.s || 1;
        on.r += +b.dataset.r || 0;
        turn();
      }),
  );
  $("del").onclick = () => {
    on?.remove();
    on = null;
  };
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
    c.innerHTML = `<small>Вопрос ${n + 1} из 6</small><p>${q}</p><div class="row"></div><p role="status"></p>`;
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
    " (демо)";
};

import { resources } from "../../shared/resources.js";
import { calculateMany } from "./task02.js";
import { calculateTotal } from "./task03.js";
import { getFreeResources, getTitles, findResourceById, countByCategory } from "./task04.js";
import { profile, updateTheme } from "./task05.js";
import { normalizeQuery, searchResources } from "./task06.js";
import { buildCatalog, formatLabel } from "./task07.js";

const output = document.querySelector("#output");

// создаем блок задания и возвращаем функцию для добавления строк
function createTask(title) {
  const section = document.createElement("section");
  section.className = "panel task";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const pre = document.createElement("pre");
  section.append(heading, pre);
  output.append(section);

  return (text, status) => {
    const line = document.createElement("span");
    if (status) line.className = status;
    line.textContent = text + "\n";
    pre.append(line);
    console.log(text);
  };
}

// проверка с пометкой OK или ОШИБКА
function check(log, label, condition) {
  log(`${condition ? "OK" : "ОШИБКА"}: ${label}`, condition ? "ok" : "fail");
}

// значение с кавычками для строк, чтобы "52" не путалось с 52
function show(value) {
  if (Number.isNaN(value)) return "NaN"; // JSON.stringify превращает NaN в null
  return JSON.stringify(value);
}

// ---------- 1 ----------
{
  const log = createTask("1. Предсказываем значения");
  const rows = [
    ["'5' + 2", "5" + 2],
    ["Number('5') + 2", Number("5") + 2],
    ["0 === false", 0 === false],
    ["Boolean('')", Boolean("")],
  ];
  for (const [expression, value] of rows) {
    log(`${expression}  ->  ${show(value)}  (${typeof value})`);
  }
}

// ---------- 2 ----------
{
  const log = createTask("2. Условия и расчет стоимости (unitPrice = 20)");
  const results = calculateMany([0, 4, 5, 9, 10, -1, "abc", NaN, 2.5], 20);
  for (const r of results) {
    if (r.ok) {
      log(`quantity ${r.quantity}: скидка ${r.discount}%, без скидки ${r.subtotal}, итог ${r.total}`);
    } else {
      log(`quantity ${show(r.quantity)}: ошибка, ${r.error}`);
    }
  }
  const byQuantity = Object.fromEntries(results.filter((r) => r.ok).map((r) => [r.quantity, r]));
  check(log, "4 штуки без скидки", byQuantity[4].discount === 0 && byQuantity[4].total === 80);
  check(log, "5 штук скидка 10%", byQuantity[5].discount === 10 && byQuantity[5].total === 90);
  check(log, "9 штук скидка 10%", byQuantity[9].discount === 10 && byQuantity[9].total === 162);
  check(log, "10 штук скидка 15%, а не 25%", byQuantity[10].discount === 15 && byQuantity[10].total === 170);
  check(log, "0 штук дает 0", byQuantity[0].total === 0);
}

// ---------- 3 ----------
{
  const log = createTask("3. calculateTotal(prices)");
  const prices = Object.freeze([10, 20.5, 5]);
  log(`calculateTotal([10, 20.5, 5]) = ${calculateTotal(prices)}`);
  log(`calculateTotal([]) = ${calculateTotal([])}`);
  log(`calculateTotal([0.1, 0.2]) = ${calculateTotal([0.1, 0.2])}`);
  check(log, "пустой массив дает 0", calculateTotal([]) === 0);
  check(log, "0.1 + 0.2 дает 0.3", calculateTotal([0.1, 0.2]) === 0.3);
  check(log, "возвращается число", typeof calculateTotal(prices) === "number");
  check(log, "массив не изменился (он заморожен, иначе была бы ошибка)", prices.length === 3 && prices[0] === 10);
  try {
    calculateTotal([1, "2"]);
    check(log, "строка в массиве дает ошибку", false);
  } catch (error) {
    check(log, `строка в массиве дает ошибку: ${error.message}`, true);
  }
}

// ---------- 4 ----------
{
  const log = createTask("4. map, filter, find");
  const before = JSON.stringify(resources);
  const free = getFreeResources(resources);
  const titles = getTitles(resources);
  log(`бесплатных: ${free.length}, id: ${free.map((r) => r.id).join(", ")}`);
  log(`названия: ${titles.join(" | ")}`);
  log(`по id js-arrays: ${findResourceById(resources, "js-arrays")?.title}`);
  log(`по id nope: ${show(findResourceById(resources, "nope"))}`);
  log(`по категориям: ${show(countByCategory(resources))}`);
  check(log, "отсутствующий id дает null", findResourceById(resources, "nope") === null);
  check(log, "исходный массив не изменился", JSON.stringify(resources) === before);
}

// ---------- 5 ----------
{
  const log = createTask("5. updateTheme без мутации");
  const updated = updateTheme(profile, "dark");
  log(`исходная тема: ${profile.preferences.theme}`);
  log(`новая тема: ${updated.preferences.theme}`);
  check(log, "исходная тема осталась light", profile.preferences.theme === "light");
  check(log, "новый профиль", updated !== profile);
  check(log, "новый объект preferences", updated.preferences !== profile.preferences);
  check(
    log,
    "notifications не меняли, объект тот же",
    updated.preferences.notifications === profile.preferences.notifications,
  );
}

// ---------- 6 ----------
{
  const log = createTask("6. Поиск");
  for (const query of ["  react  ", "CSS", "такого нет", "", "   "]) {
    const found = searchResources(resources, query);
    log(`${show(query)} -> normalizeQuery ${show(normalizeQuery(query))}, найдено ${found.length}: ${found.map((r) => r.id).join(", ")}`);
  }
  check(log, "react найден", searchResources(resources, " react ")[0]?.id === "react-ui");
  check(log, "CSS найден", searchResources(resources, "CSS").length === 1);
  check(log, "пустой запрос дает все", searchResources(resources, "").length === resources.length);
  check(log, "неизвестный запрос дает пустой список", searchResources(resources, "такого нет").length === 0);
  check(log, "название не изменилось", resources[5].title === "React-компоненты");
}

// ---------- 7 ----------
{
  const log = createTask("7. Каталог: поиск, категория, сортировка");
  const before = resources.map((r) => r.id).join();
  log("порядок: поиск, категория, сортировка, подпись");

  const js = buildCatalog(resources, { category: "JavaScript" });
  log(`категория JavaScript: ${js.map(formatLabel).join(" | ")}`);

  const desc = buildCatalog(resources, { sort: "desc" });
  log(`сортировка Я-А: ${desc.map((r) => r.title).join(" | ")}`);

  const mixed = buildCatalog(resources, { query: "html", category: "CSS" });
  check(log, "html + категория CSS дает пустой список", mixed.length === 0);

  const both = buildCatalog(resources, { query: "javascript", category: "JavaScript" });
  check(log, "javascript + категория JavaScript дает 2 записи", both.length === 2);

  check(log, "сортировка не меняет исходный массив", resources.map((r) => r.id).join() === before);
}

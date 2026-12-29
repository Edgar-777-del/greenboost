import { GUIDE, INGREDIENTS } from "./data.js";
import * as m from "./model.js";
import { announce, ask, h, icon, numberField, sheet } from "./ui.js";

const KEY = "greenboost-library";
const TABS = { recipe: "Recipe", saved: "Saved", ingredients: "Ingredients", analyzer: "Analyzer", guide: "Guide" };

const fresh = () => ({ recipes: [], draft: m.emptyRecipe(), pricing: m.defaultPricing(navigator.language) });
let library = load();
let view = { tab: "recipe", search: "", category: "", topic: null };
let drink = { volume: 250, calories: 0, caffeine: 0, sugar: 0, protein: 0 };

function load() {
  try {
    const text = localStorage.getItem(KEY);
    if (text === null) return fresh();
    const saved = m.readLibrary(text, navigator.language);
    if (saved) return saved;
    localStorage.setItem(`${KEY}-damaged-${Date.now()}`, text);
    announce("Your saved recipes couldn't be read. A copy was kept.");
  } catch {
    announce("This browser is blocking storage, so recipes won't be saved.");
  }
  return fresh();
}

function update(changes) {
  library = { ...library, ...changes };
  try {
    localStorage.setItem(KEY, JSON.stringify(library));
  } catch {
    announce("Your changes couldn't be saved on this device.");
  }
}
const setDraft = (draft) => update({ draft });
const setPricing = (pricing) => update({ pricing });
const go = (changes) => { view = { ...view, ...changes }; render(); scrollTo(0, 0); };

const same = (a, b) => JSON.stringify([a.name, a.items, a.notes]) === JSON.stringify([b.name, b.items, b.notes]);
const original = () => library.recipes.find((r) => r.id === library.draft.id);
function hasUnsavedChanges() {
  const { draft } = library;
  if (!draft.items.length && !draft.notes) return false;
  return !original() || !same(draft, original());
}
function leaveDraft(next) {
  if (!hasUnsavedChanges()) return next();
  ask({ title: "Discard your changes?", message: "The recipe you're working on has unsaved changes.", actions: [{ label: "Discard Changes", danger: true, run: next }] });
}

const card = (...rows) => h("div", { class: "card" }, rows);
const line = (label, value) => h("div", { class: "row" }, h("span", { class: "grow" }, label), h("span", { class: "dim" }, value));
const byCategory = (items, row) => Object.entries(m.CATEGORIES).flatMap(([id, label]) => {
  const matches = items.filter((i) => i.category === id);
  return matches.length ? [h("h2", {}, label), card(matches.map(row))] : [];
});

function findings(nutrition, volume) {
  const marks = { good: ["✓", "Good"], info: ["i", "Note"], warning: ["!", "Warning"] };
  const list = m.assess(nutrition, volume);
  if (!list.length) return [h("div", { class: "row dim" }, "Add a liquid to compare this recipe with the targets per 250 ml.")];
  return list.map(({ level, message }) => h("div", { class: "row" },
    h("span", { class: `mark ${level}`, role: "img", "aria-label": marks[level][1] }, marks[level][0]), h("span", { class: "grow" }, message)));
}

function totalsGrid(recipe) {
  const t = m.totals(recipe);
  const tiles = [["Volume", `${m.compact(t.volume)} ml`], ["Caffeine", `${m.compact(t.caffeine)} mg`], ["Calories", `${m.compact(t.calories)} kcal`],
    ["Sugar", `${m.compact(t.sugar)} g`], ["Protein", `${m.compact(t.protein)} g`], ["Vitamin C", `${m.compact(t.vitaminC)} mg`],
    ["Cost", m.formatMoney(library.pricing, m.recipeCost(library.pricing, recipe))]];
  return h("dl", { class: "grid" }, tiles.map(([name, value]) => h("div", {}, h("dt", {}, name), h("dd", {}, value))));
}

const itemDetail = (item, amount) => {
  const caffeine = (item.nutrition.caffeine * amount) / item.basis;
  return `${caffeine > 0 ? `${m.compact(caffeine)} mg caffeine · ` : ""}${m.formatMoney(library.pricing, m.itemCost(library.pricing, item, amount))}`;
};

function recipeScreen() {
  const { draft } = library;
  const isEmpty = !draft.items.length;
  const save = h("button", { onclick: startSaving, disabled: isEmpty || !hasUnsavedChanges() }, "Save");
  const isBlank = isEmpty && !draft.name && !draft.notes;
  const top = [
    h("div", { class: "bar" },
      h("button", { disabled: isBlank, onclick: () => leaveDraft(() => { setDraft(m.emptyRecipe()); go({}); }) }, "New"),
      h("button", { disabled: isEmpty, onclick: shareRecipe }, "Share"), save),
    h("h1", {}, draft.name || "New Recipe"),
  ];
  if (isEmpty) {
    return [...top, h("div", { class: "empty" }, h("img", { src: "icons/icon-192.png", alt: "" }), h("h1", {}, "No Ingredients Yet"),
      h("p", { class: "dim" }, "Add a base, an energy source and some flavor to start your drink."),
      h("button", { class: "primary", onclick: addIngredients }, "Add Ingredient"))];
  }
  const totals = h("div", {}), compare = h("div", { class: "card" });
  // While typing, only the results change, so the box keeps its focus.
  const refresh = () => {
    totals.replaceChildren(totalsGrid(library.draft));
    const t = m.totals(library.draft);
    compare.replaceChildren(...findings(t, t.volume));
    save.disabled = !hasUnsavedChanges();
  };
  refresh();
  const rows = draft.items.filter(({ id }) => m.ingredient(id)).map(({ id, amount }) => {
    const item = m.ingredient(id);
    const detail = h("div", { class: "dim" }, itemDetail(item, amount));
    return h("div", { class: "row" }, h("div", { class: "grow" }, item.name, detail),
      numberField({
        label: item.name, value: amount, unit: item.unit === "serving" ? "serv." : item.unit,
        onInput: (value) => { setDraft(m.setAmount(library.draft, id, value)); detail.textContent = itemDetail(item, value); refresh(); },
      }),
      h("button", { class: "danger", "aria-label": `Remove ${item.name}`, onclick: () => { setDraft(m.removeItem(library.draft, id)); render(); } }, "✕"));
  });
  return [...top,
    h("h2", {}, "Totals"), card(totals, m.totals(draft).volume > 0 && h("button", { class: "row action", onclick: changeBatchSize }, "Change Batch Size")),
    h("h2", {}, "Ingredients"), card(rows, h("button", { class: "row action", onclick: addIngredients }, "+ Add Ingredient")),
    h("h2", {}, "Notes"), card(h("textarea", {
      rows: 3, maxlength: 4000, "aria-label": "Notes", placeholder: "How it tasted, how to mix it, what to change", value: draft.notes,
      oninput: (event) => { setDraft({ ...library.draft, notes: event.target.value }); refresh(); },
    })),
    h("h2", {}, "How It Compares"), compare];
}

function startSaving() {
  const store = (id) => (name) => {
    const saved = { ...library.draft, id, name };
    const recipes = [...library.recipes.filter((r) => r.id !== id), saved]
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    update({ recipes, draft: saved });
    render();
    announce("Recipe saved");
  };
  const newID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const actions = original()
    ? [{ label: "Update Recipe", run: store(library.draft.id) }, { label: "Save as New Recipe", run: store(newID) }]
    : [{ label: "Save", run: store(newID) }];
  ask({ title: "Save Recipe", field: { label: "Name", value: library.draft.name }, actions });
}

async function shareRecipe() {
  const text = m.shareText(library.draft);
  try {
    if (navigator.share) return await navigator.share({ text });
    await navigator.clipboard.writeText(text);
    announce("Recipe copied");
  } catch (error) {
    if (error.name !== "AbortError") announce("Sharing didn't work in this browser.");
  }
}

function addIngredients() {
  let search = "";
  const list = h("div", {});
  const refresh = () => {
    const rows = byCategory(matching(search), (item) => {
      const isIn = library.draft.items.some((i) => i.id === item.id);
      return h("button", { class: "row", disabled: isIn, onclick: () => { setDraft(m.setAmount(library.draft, item.id, item.typicalAmount)); refresh(); } },
        h("span", { class: "grow" }, item.name, h("div", { class: "dim" }, `Usual amount: ${m.formatAmount(item, item.typicalAmount)}`)),
        h("span", { "aria-label": isIn ? "In recipe" : "Add" }, isIn ? "✓" : "+"));
    });
    list.replaceChildren(...(rows.length ? rows : [h("p", { class: "empty dim" }, "No ingredients found.")]));
  };
  refresh();
  sheet({
    title: "Add Ingredients", onClose: render,
    body: () => [h("input", { class: "text", type: "search", placeholder: "Search ingredients", "aria-label": "Search ingredients", oninput: (e) => { search = e.target.value; refresh(); } }), list],
  });
}

function matching(search, category = "") {
  const term = search.trim().toLowerCase();
  return INGREDIENTS.filter((i) => (!category || i.category === category) && `${i.name} ${i.summary}`.toLowerCase().includes(term));
}

function changeBatchSize() {
  let volume = m.totals(library.draft).volume;
  const preview = h("div", {});
  const refresh = () => {
    const scaled = m.scaleTo(library.draft, volume);
    const rows = scaled.items.filter(({ id }) => m.ingredient(id)).map(({ id, amount }) => line(m.ingredient(id).name, m.formatAmount(m.ingredient(id), amount)));
    preview.replaceChildren(h("p", { class: "foot" }, `Servings of 250 ml: ${m.compact(volume / m.SERVING_ML)}`), h("h2", {}, "New Amounts"),
      card(rows, line("Cost", m.formatMoney(library.pricing, m.recipeCost(library.pricing, scaled)))));
  };
  sheet({
    title: "Batch Size", done: "Apply", cancel: true, onDone: () => { setDraft(m.scaleTo(library.draft, volume)); render(); },
    body: (rerender) => {
      refresh();
      const sizes = [[250, "250 ml"], [500, "500 ml"], [1000, "1 L"], [2000, "2 L"]];
      return [card(
        h("div", { class: "row" }, h("span", { class: "grow" }, "Total Volume"), numberField({ label: "Total volume", value: volume, unit: "ml", onInput: (v) => { volume = v; refresh(); } })),
        h("div", { class: "sizes" }, sizes.map(([size, label]) => h("button", { onclick: () => { volume = size; rerender(); } }, label)))), preview];
    },
  });
}

function savedScreen() {
  const rows = library.recipes.map((recipe) => {
    const t = m.totals(recipe);
    const open = () => leaveDraft(() => { setDraft(recipe); go({ tab: "recipe" }); });
    const remove = () => ask({ title: `Delete ${recipe.name}?`, message: "This can't be undone.", actions: [{ label: "Delete", danger: true, run: () => { update({ recipes: library.recipes.filter((r) => r.id !== recipe.id) }); render(); } }] });
    return h("div", { class: "row" },
      h("button", { class: "grow", style: "text-align:left;color:inherit;padding:0", onclick: open }, recipe.name,
        h("div", { class: "dim" }, `${m.compact(t.volume)} ml · ${m.compact(t.caffeine)} mg caffeine · ${m.formatMoney(library.pricing, m.recipeCost(library.pricing, recipe))}`),
        recipe.notes && h("div", { class: "dim one-line" }, recipe.notes)),
      h("button", { class: "danger", "aria-label": `Delete ${recipe.name}`, onclick: remove }, "Delete"));
  });
  return [h("h1", {}, "Saved Recipes"), rows.length ? card(rows) : h("p", { class: "empty dim" }, "Recipes you save appear here."),
    rows.length > 0 && h("p", { class: "foot" }, "Recipes are kept only on this device. Clearing the browser's data deletes them.")];
}

function ingredientsScreen() {
  const list = h("div", {});
  const refresh = () => {
    const rows = byCategory(matching(view.search, view.category), (item) => h("button", { class: "row", onclick: () => showIngredient(item) },
      h("span", { class: "grow" }, item.name, h("div", { class: "dim" }, item.summary)), h("span", { class: "dim", "aria-hidden": "true" }, "›")));
    list.replaceChildren(...(rows.length ? rows : [h("p", { class: "empty dim" }, "No ingredients found.")]));
  };
  refresh();
  const options = [["", "All Categories"], ...Object.entries(m.CATEGORIES)];
  const select = h("select", { "aria-label": "Category", onchange: (e) => { view = { ...view, category: e.target.value }; refresh(); } }, options.map(([id, label]) => h("option", { value: id }, label)));
  select.value = view.category;
  return [h("div", { class: "bar" }, select, h("button", { onclick: showPrices }, "Prices")), h("h1", {}, "Ingredients"),
    h("input", { class: "text", type: "search", placeholder: "Search ingredients", "aria-label": "Search ingredients", value: view.search, oninput: (e) => { view = { ...view, search: e.target.value }; refresh(); } }), list];
}

function priceRow(item, title, rerender) {
  const label = h("div", { class: "dim" });
  const refresh = () => {
    const isOwn = Object.hasOwn(library.pricing.own, item.id);
    label.replaceChildren(`${isOwn ? "Your price" : "Estimate"} ${m.basisLabel(item)}`, ...(isOwn ? [
      h("button", { style: "display:block;padding:0", "aria-label": `Use estimate for ${item.name}`, onclick: () => { setPricing(m.setPrice(library.pricing, item, null)); rerender(); } }, "Use Estimate"),
    ] : []));
  };
  refresh();
  return h("div", { class: "row" }, h("div", { class: "grow" }, title, label),
    numberField({ label: `${item.name} price ${m.basisLabel(item)}`, value: m.price(library.pricing, item), unit: library.pricing.currency, allowsZero: true,
      onInput: (value) => { setPricing(m.setPrice(library.pricing, item, value)); refresh(); } }));
}

function showIngredient(item) {
  const n = item.nutrition;
  sheet({
    title: item.name, onClose: render,
    body: (rerender) => {
      const isIn = library.draft.items.some((i) => i.id === item.id);
      return [card(h("p", { class: "row" }, item.summary), line("Category", m.CATEGORIES[item.category]), line("Antioxidants", item.antioxidants), line("Usual amount per drink", m.formatAmount(item, item.typicalAmount))),
        h("h2", {}, `Nutrition ${m.basisLabel(item)}`),
        card(line("Caffeine", `${m.compact(n.caffeine)} mg`), line("Calories", `${m.compact(n.calories)} kcal`), line("Sugar", `${m.compact(n.sugar)} g`), line("Protein", `${m.compact(n.protein)} g`), line("Vitamin C", `${m.compact(n.vitaminC)} mg`)),
        h("h2", {}, "Price"), card(priceRow(item, "Price", rerender)), h("h2", {}, ""),
        card(h("button", { class: "row action", disabled: isIn, onclick: () => { setDraft(m.setAmount(library.draft, item.id, item.typicalAmount)); rerender(); } }, isIn ? "In Current Recipe" : "Add to Current Recipe"))];
    },
  });
}

function showPrices() {
  sheet({
    title: "Prices", onClose: render,
    body: (rerender) => {
      const { pricing } = library;
      const isUSD = pricing.currency === "USD";
      const select = h("select", { "aria-label": "Currency", onchange: (e) => { setPricing(m.changeCurrency(library.pricing, e.target.value)); rerender(); } },
        Object.entries(m.CURRENCIES).map(([code, { label }]) => h("option", { value: code }, `${label} (${code})`)));
      select.value = pricing.currency;
      return [card(h("div", { class: "row" }, h("span", { class: "grow" }, "Currency"), select),
        !isUSD && h("div", { class: "row" }, h("span", { class: "grow" }, "1 US dollar ="),
          numberField({ label: "Exchange rate", value: m.rateFor(pricing), unit: pricing.currency, decimals: 4, onInput: (v) => setPricing(m.setRate(library.pricing, v)), onDone: rerender }))),
        h("p", { class: "foot" }, isUSD ? "Built-in prices are rough estimates. Enter what you actually pay for accurate costs."
          : "Built-in prices are rough US dollar estimates, converted with this rate. The rate doesn't update by itself. Prices you enter don't change with it."),
        byCategory(INGREDIENTS, (item) => priceRow(item, item.name, rerender))].flat();
    },
  });
}

function analyzerScreen() {
  const per100 = h("div", { class: "card" }), compare = h("div", { class: "card" });
  const refresh = () => {
    const per = (key, unit) => `${m.compact((drink[key] * 100) / drink.volume)} ${unit}`;
    per100.replaceChildren(line("Calories", per("calories", "kcal")), line("Caffeine", per("caffeine", "mg")), line("Sugar", per("sugar", "g")), line("Protein", per("protein", "g")));
    compare.replaceChildren(...findings(drink, drink.volume));
  };
  refresh();
  const row = (label, key, unit) => h("div", { class: "row" }, h("span", { class: "grow" }, label),
    numberField({ label, value: drink[key], unit, allowsZero: key !== "volume", onInput: (value) => { drink = { ...drink, [key]: value }; refresh(); } }));
  const totals = m.totals(library.draft);
  return [h("h1", {}, "Analyzer"), h("h2", {}, "Drink"),
    card(row("Volume", "volume", "ml"), row("Calories", "calories", "kcal"), row("Caffeine", "caffeine", "mg"), row("Sugar", "sugar", "g"), row("Protein", "protein", "g"),
      h("button", { class: "row action", disabled: totals.volume <= 0, onclick: () => { drink = totals; render(); } }, "Use Current Recipe")),
    h("h2", {}, "Per 100 ml"), per100, h("h2", {}, "How It Compares"), compare];
}

function guideScreen() {
  const topic = GUIDE.find((t) => t.title === view.topic);
  if (topic) {
    return [h("button", { onclick: () => go({ topic: null }) }, "‹ Guide"), h("h1", {}, topic.title),
      topic.entries.flatMap(({ title, text }) => [h("h2", {}, title), card(h("p", { class: "row" }, text))])].flat();
  }
  return [h("h1", {}, "Guide"), card(GUIDE.map(({ title }) => h("button", { class: "row", onclick: () => go({ topic: title }) }, h("span", { class: "grow" }, title), h("span", { class: "dim", "aria-hidden": "true" }, "›")))),
    h("p", { class: "foot" }, "General information, not medical advice. Nutrition values are estimates; check your suppliers' labels.")];
}

const SCREENS = { recipe: recipeScreen, saved: savedScreen, ingredients: ingredientsScreen, analyzer: analyzerScreen, guide: guideScreen };

function render() {
  document.getElementById("screen").replaceChildren(...SCREENS[view.tab]().flat(Infinity).filter(Boolean));
  document.getElementById("tabs").replaceChildren(...Object.entries(TABS).map(([id, label]) =>
    h("button", { "aria-current": view.tab === id && "page", onclick: () => go({ tab: id, topic: null }) }, icon(id), label)));
}

function setUpInstalling() {
  const banner = document.getElementById("install");
  const isInstalled = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  let isHidden = false;
  const offer = (text, button) => {
    if (isInstalled || isHidden) return;
    banner.replaceChildren(h("p", {}, text), ...[button].filter(Boolean), h("button", { "aria-label": "Hide install tip", onclick: () => { isHidden = true; banner.replaceChildren(); } }, "✕"));
  };
  if (/iPhone|iPad/.test(navigator.userAgent)) offer("Install GreenBoost: tap Share, then Add to Home Screen.");
  else if (/Android/.test(navigator.userAgent)) offer("Install GreenBoost: open the browser menu, then Add to Home screen.");
  addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    offer("Install GreenBoost on this device.", h("button", { onclick: () => event.prompt() }, "Install"));
  });
  addEventListener("appinstalled", () => banner.replaceChildren());
}

render();
setUpInstalling();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch((error) => console.warn("Offline use is unavailable:", error));

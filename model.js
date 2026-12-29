// Calculations, matching the iPhone app. Nothing here changes its arguments.
import { INGREDIENTS } from "./data.js";

const byID = new Map(INGREDIENTS.map((i) => [i.id, i]));
export const ingredient = (id) => byID.get(id);

export const CATEGORIES = {
  base: "Base", energy: "Energy Sources", flavor: "Flavor Enhancers", electrolyte: "Electrolytes",
  sweetener: "Natural Sweeteners", vitamin: "Vitamins", antioxidant: "Antioxidants",
};

// What one US dollar was worth on 28 December 2026 (ECB reference rates).
export const CURRENCIES = {
  CHF: { label: "Swiss Franc", rate: 0.865 }, EUR: { label: "Euro", rate: 0.937 },
  GBP: { label: "British Pound", rate: 0.783 }, USD: { label: "US Dollar", rate: 1 },
};

export const SERVING_ML = 250;
const isPositive = (n) => Number.isFinite(n) && n > 0;

/** Reads "1.5" or "1,5". Returns null for anything that isn't a plain non-negative number. */
export function parseNumber(text) {
  const match = /^(\d*)(?:[.,](\d*))?$/.exec(text.trim());
  if (!match || !(match[1] || match[2])) return null;
  return Number(`${match[1] || 0}.${match[2] || 0}`);
}

export const compact = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
const rounded = (n) => Math.round(n * 100) / 100;

export function formatAmount(item, amount) {
  if (item.unit !== "serving") return `${compact(amount)} ${item.unit}`;
  return `${compact(amount)} ${amount === 1 ? "serving" : "servings"}`;
}

export function basisLabel(item) {
  if (item.unit !== "serving") return `per ${formatAmount(item, item.basis)}`;
  return item.servingSize ? `per serving (${item.servingSize})` : "per serving";
}

const NUTRIENTS = ["caffeine", "calories", "sugar", "protein", "vitaminC"];

export function totals(recipe) {
  const zero = Object.fromEntries([...NUTRIENTS, "volume"].map((key) => [key, 0]));
  return recipe.items.reduce((sum, { id, amount }) => {
    const item = ingredient(id);
    if (!item) return sum;
    const added = NUTRIENTS.map((key) => [key, sum[key] + (item.nutrition[key] * amount) / item.basis]);
    // Powders and supplement servings dissolve, so only liquids count.
    return { ...Object.fromEntries(added), volume: sum.volume + (item.unit === "ml" ? amount : 0) };
  }, zero);
}

export const emptyRecipe = () => ({ id: null, name: "", items: [], notes: "" });

export function setAmount(recipe, id, amount) {
  if (!isPositive(amount)) return recipe;
  const exists = recipe.items.some((i) => i.id === id);
  const items = exists
    ? recipe.items.map((i) => (i.id === id ? { id, amount } : i))
    : [...recipe.items, { id, amount }];
  return { ...recipe, items };
}

export const removeItem = (recipe, id) => ({ ...recipe, items: recipe.items.filter((i) => i.id !== id) });

/** Changes every amount in proportion so the liquid adds up to `volume` ml. */
export function scaleTo(recipe, volume) {
  const current = totals(recipe).volume;
  if (!isPositive(volume) || !isPositive(current)) return recipe;
  const items = recipe.items.map((i) => ({ ...i, amount: i.amount * (volume / current) }));
  return items.every((i) => isPositive(i.amount)) ? { ...recipe, items } : recipe;
}

export const defaultPricing = (locale) => {
  const region = new Intl.Locale(locale || "en-US").region;
  const currency = { CH: "CHF", LI: "CHF", GB: "GBP", DE: "EUR", FR: "EUR", IT: "EUR", AT: "EUR", ES: "EUR", NL: "EUR", BE: "EUR", IE: "EUR", PT: "EUR", FI: "EUR", GR: "EUR", LU: "EUR" }[region];
  return { currency: currency ?? "USD", rates: {}, own: {} };
};

export const rateFor = (pricing, currency = pricing.currency) => pricing.rates[currency] ?? CURRENCIES[currency].rate;
export const estimate = (pricing, item) => item.nutrition.cost * rateFor(pricing);
export const price = (pricing, item) => pricing.own[item.id] ?? estimate(pricing, item);
export const itemCost = (pricing, item, amount) => (price(pricing, item) * amount) / item.basis;

export const recipeCost = (pricing, recipe) => recipe.items.reduce((sum, { id, amount }) => {
  const item = ingredient(id);
  return item ? sum + itemCost(pricing, item, amount) : sum;
}, 0);

export const formatMoney = (pricing, amount) =>
  amount.toLocaleString(undefined, { style: "currency", currency: pricing.currency });

export function changeCurrency(pricing, currency) {
  const factor = rateFor(pricing, currency) / rateFor(pricing);
  const own = Object.fromEntries(Object.entries(pricing.own).map(([id, value]) => [id, value * factor]));
  return { ...pricing, currency, own };
}

export function setRate(pricing, rate) {
  if (pricing.currency === "USD" || !isPositive(rate)) return pricing;
  return { ...pricing, rates: { ...pricing.rates, [pricing.currency]: rate } };
}

/** Sets a price per basis. Null, or the estimate itself, goes back to the estimate. */
export function setPrice(pricing, item, value) {
  const { [item.id]: _, ...others } = pricing.own;
  if (value === null || value === estimate(pricing, item)) return { ...pricing, own: others };
  if (!Number.isFinite(value) || value < 0) return pricing;
  return { ...pricing, own: { ...others, [item.id]: value } };
}

/** Findings about how a drink compares with the guide's targets per 250 ml. */
export function assess(nutrition, volume) {
  if (!isPositive(volume)) return [];
  const per = (key) => rounded((nutrition[key] * SERVING_ML) / volume);
  const caffeine = per("caffeine"), sugar = per("sugar"), calories = per("calories");
  const finding = (level, message) => ({ level, message });
  const caf = `${compact(caffeine)} mg caffeine per 250 ml`;
  const sug = `${compact(sugar)} g sugar per 250 ml`;
  const cal = `${compact(calories)} kcal per 250 ml`;
  const findings = [
    caffeine === 0 ? finding("info", "Caffeine-free. The guide's target is 80–150 mg per 250 ml.")
      : caffeine < 80 ? finding("info", `${caf} is below the 80–150 mg target.`)
      : caffeine <= 150 ? finding("good", `${caf} is within the 80–150 mg target.`)
      : finding("warning", `${caf} is above the 80–150 mg target. Consider reducing it.`),
    sugar <= 5 ? finding("good", `${sug} meets the 5 g target.`)
      : sugar <= 10 ? finding("info", `${sug} is moderate. The target is 5 g or less.`)
      : finding("warning", `${sug} is high. The target is 5 g or less.`),
    calories <= 30 ? finding("good", `${cal} is low-calorie.`)
      : calories <= 50 ? finding("info", `${cal} is moderate. The target is 30 kcal or less.`)
      : finding("warning", `${cal} is high. The target is 30 kcal or less.`),
  ];
  const total = rounded(nutrition.caffeine);
  if (total <= 400) return findings;
  return [...findings, finding("warning", `The whole batch has ${compact(total)} mg caffeine. The FDA cites 400 mg a day as the limit for most healthy adults, so don't drink it all in one day.`)];
}

export function shareText(recipe) {
  const t = totals(recipe);
  const lines = recipe.items.map(({ id, amount }) => [ingredient(id), amount]).filter(([i]) => i)
    .map(([i, amount]) => `• ${i.name}: ${formatAmount(i, amount)}`);
  const notes = recipe.notes.trim();
  return `${recipe.name || "GreenBoost recipe"}\n\n${lines.join("\n")}\n\n${compact(t.volume)} ml · ${compact(t.caffeine)} mg caffeine · ${compact(t.calories)} kcal · ${compact(t.sugar)} g sugar${notes ? `\n\nNotes: ${notes}` : ""}`;
}

/** Checks saved data before using it. Returns null if it isn't a GreenBoost library. */
export function readLibrary(text, locale) {
  try {
    const data = JSON.parse(text);
    const isRecipe = (r) => r && typeof r.name === "string" && typeof r.notes === "string" && Array.isArray(r.items)
      && r.items.every((i) => i && typeof i.id === "string" && isPositive(i.amount));
    const p = data?.pricing;
    const numbers = (o) => o && typeof o === "object" && Object.values(o).every((n) => Number.isFinite(n) && n >= 0);
    if (!Array.isArray(data?.recipes) || !data.recipes.every(isRecipe) || !isRecipe(data.draft)) return null;
    const pricing = p && Object.hasOwn(CURRENCIES, p.currency) && numbers(p.rates) && numbers(p.own) ? p : defaultPricing(locale);
    return { recipes: data.recipes, draft: data.draft, pricing };
  } catch {
    return null;
  }
}

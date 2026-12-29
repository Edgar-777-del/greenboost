import test from "node:test";
import assert from "node:assert/strict";
import * as m from "../model.js";
import { INGREDIENTS } from "../data.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
const recipe = (...items) => ({ ...m.emptyRecipe(), items: items.map(([id, amount]) => ({ id, amount })) });
const usd = { currency: "USD", rates: {}, own: {} };
const phoneTest = recipe(["filtered-water", 150], ["green-tea-extract", 200], ["lemon-extract", 30]);

test("matches the totals the iPhone app showed for the same recipe", () => {
  const t = m.totals(phoneTest);
  near(t.volume, 380); near(t.caffeine, 80); near(t.calories, 4.9); near(t.sugar, 0.15); near(t.vitaminC, 15);
  near(m.recipeCost(usd, phoneTest), 0.324);
});
test("servings and tablespoon-based values use their own basis", () => {
  near(m.totals(recipe(["vitamin-c", 1])).vitaminC, 100);
  near(m.totals(recipe(["agave-nectar", 15])).sugar, 15);
  near(m.totals(recipe(["coconut-water", 200], ["stevia", 2], ["coq10", 1])).volume, 200);
});
test("scaling is proportional and rejects bad volumes", () => {
  const big = m.scaleTo(phoneTest, 3800);
  near(m.totals(big).volume, 3800); near(big.items[1].amount, 2000);
  for (const bad of [0, -1, NaN, Infinity]) assert.equal(m.scaleTo(phoneTest, bad), phoneTest);
  const powder = recipe(["stevia", 1]); assert.equal(m.scaleTo(powder, 500), powder);
});
test("numbers accept a dot or comma and nothing else", () => {
  assert.deepEqual(["1.5", "1,5", ".5", "7", "0"].map(m.parseNumber), [1.5, 1.5, 0.5, 7, 0]);
  for (const bad of ["", ".", "12abc", "-1", "1e5", "1.2.3"]) assert.equal(m.parseNumber(bad), null);
});
test("own prices replace estimates and convert between currencies", () => {
  const item = m.ingredient("guarana");
  const chf = m.setPrice(m.setRate({ currency: "CHF", rates: {}, own: {} }, 0.8), item, 4);
  near(m.price(m.changeCurrency(chf, "USD"), item), 5);
  near(m.price(m.changeCurrency(m.changeCurrency(chf, "USD"), "CHF"), item), 4);
  near(m.price(m.setPrice(chf, item, null), item), 0.2);
  assert.deepEqual(m.setPrice(chf, item, m.estimate(chf, item)).own, {});
  assert.equal(m.setPrice(chf, item, -1), chf); assert.equal(m.setRate(chf, 0), chf);
});
test("the first currency follows the region", () => {
  assert.equal(m.defaultPricing("de-CH").currency, "CHF"); assert.equal(m.defaultPricing("en-US").currency, "USD");
});
test("targets use the same limits as the iPhone app", () => {
  const level = (n) => m.assess({ caffeine: 0, sugar: 0, calories: 0, ...n }, 250).map((f) => f.level);
  assert.deepEqual([79, 80, 150, 151].map((caffeine) => level({ caffeine })[0]), ["info", "good", "good", "warning"]);
  assert.deepEqual([5, 10, 10.1].map((sugar) => level({ sugar })[1]), ["good", "info", "warning"]);
  assert.deepEqual([30, 50, 51].map((calories) => level({ calories })[2]), ["good", "info", "warning"]);
  assert.equal(level({ caffeine: 401 }).length, 4); assert.deepEqual(m.assess({}, 0), []);
});
test("edits leave the original unchanged", () => {
  const before = structuredClone(phoneTest);
  m.setAmount(phoneTest, "guarana", 5); m.removeItem(phoneTest, "lemon-extract"); m.scaleTo(phoneTest, 500);
  assert.deepEqual(phoneTest, before);
});
test("saved data is checked before use", () => {
  const good = { recipes: [phoneTest], draft: m.emptyRecipe(), pricing: usd };
  assert.deepEqual(m.readLibrary(JSON.stringify(good), "en-US"), good);
  assert.equal(m.readLibrary("not json", "en-US"), null);
  assert.equal(m.readLibrary('{"recipes":[{"name":1}],"draft":{}}', "en-US"), null);
  assert.equal(m.readLibrary(JSON.stringify({ ...good, pricing: { currency: "XXX" } }), "en-US").pricing.currency, "USD");
});
test("shared text lists amounts and notes", () => {
  const text = m.shareText({ ...recipe(["vitamin-c", 2]), notes: "Chill" });
  assert.match(text, /Vitamin C: 2 servings/); assert.match(text, /Notes: Chill/);
});
test("ingredient ids are unique", () => assert.equal(new Set(INGREDIENTS.map((i) => i.id)).size, 18));

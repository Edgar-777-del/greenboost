// Copied from the iPhone app (IngredientCatalog.swift and GuideContent.swift). Costs are US dollar estimates per basis.
export const INGREDIENTS = [
 {
  "id": "filtered-water",
  "name": "Filtered Water",
  "category": "base",
  "summary": "Neutral base that makes up most of the drink.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "None",
  "typicalAmount": 150
 },
 {
  "id": "green-tea-extract",
  "name": "Green Tea Extract",
  "category": "energy",
  "summary": "Natural caffeine source with L-theanine. Rich in EGCG antioxidants.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 40,
   "calories": 2,
   "cost": 0.15,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "High (EGCG)",
  "typicalAmount": 75
 },
 {
  "id": "yerba-mate",
  "name": "Yerba Mate",
  "category": "energy",
  "summary": "Contains caffeine, theobromine and theophylline, plus vitamins and minerals.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 35,
   "calories": 5,
   "cost": 0.12,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "High",
  "typicalAmount": 45
 },
 {
  "id": "guarana",
  "name": "Guarana Extract",
  "category": "energy",
  "summary": "The strongest natural caffeine source in this list.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 80,
   "calories": 1,
   "cost": 0.25,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "Medium",
  "typicalAmount": 10
 },
 {
  "id": "ginseng",
  "name": "Ginseng Extract",
  "category": "energy",
  "summary": "Caffeine-free herb, traditionally used for mental clarity and endurance.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 2,
   "cost": 0.3,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "Medium",
  "typicalAmount": 15
 },
 {
  "id": "lemon-extract",
  "name": "Lemon Extract",
  "category": "flavor",
  "summary": "Natural citric acid gives a refreshing taste and some vitamin C.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 3,
   "cost": 0.08,
   "sugar": 0.5,
   "protein": 0,
   "vitaminC": 50
  },
  "antioxidants": "Medium",
  "typicalAmount": 30
 },
 {
  "id": "lime-extract",
  "name": "Lime Extract",
  "category": "flavor",
  "summary": "Bright flavor with natural citric acid and vitamin C.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 3,
   "cost": 0.08,
   "sugar": 0.5,
   "protein": 0,
   "vitaminC": 45
  },
  "antioxidants": "Medium",
  "typicalAmount": 30
 },
 {
  "id": "ginger-extract",
  "name": "Ginger Extract",
  "category": "flavor",
  "summary": "Warming, spicy flavor, traditionally used to aid digestion.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 2,
   "cost": 0.1,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 5
  },
  "antioxidants": "Low",
  "typicalAmount": 10
 },
 {
  "id": "mint-extract",
  "name": "Mint Extract",
  "category": "flavor",
  "summary": "Refreshing, cooling flavor.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 1,
   "cost": 0.09,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "Low",
  "typicalAmount": 15
 },
 {
  "id": "coconut-water",
  "name": "Coconut Water",
  "category": "electrolyte",
  "summary": "Natural source of potassium, sodium and magnesium. Contains some sugar.",
  "unit": "ml",
  "basis": 100,
  "nutrition": {
   "caffeine": 0,
   "calories": 20,
   "cost": 0.2,
   "sugar": 4,
   "protein": 0.5,
   "vitaminC": 3
  },
  "antioxidants": "Low",
  "typicalAmount": 75
 },
 {
  "id": "sea-salt",
  "name": "Sea Salt",
  "category": "electrolyte",
  "summary": "Provides sodium and trace minerals, and lifts other flavors.",
  "unit": "g",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.01,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "None",
  "typicalAmount": 0.5
 },
 {
  "id": "magnesium-citrate",
  "name": "Magnesium Citrate",
  "category": "electrolyte",
  "summary": "A form of magnesium, which supports normal muscle function.",
  "unit": "g",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.05,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "None",
  "typicalAmount": 0.15
 },
 {
  "id": "stevia",
  "name": "Stevia",
  "category": "sweetener",
  "summary": "Plant-based and calorie-free, 200–300 times sweeter than sugar.",
  "unit": "g",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.02,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "None",
  "typicalAmount": 0.2
 },
 {
  "id": "monk-fruit",
  "name": "Monk Fruit Extract",
  "category": "sweetener",
  "summary": "Calorie-free natural sweetener.",
  "unit": "g",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.03,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "Low",
  "typicalAmount": 0.3
 },
 {
  "id": "agave-nectar",
  "name": "Agave Nectar",
  "category": "sweetener",
  "summary": "Syrup with a mild sweetness and smooth texture. High in sugar.",
  "unit": "ml",
  "basis": 15,
  "nutrition": {
   "caffeine": 0,
   "calories": 60,
   "cost": 0.12,
   "sugar": 15,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "Low",
  "typicalAmount": 5
 },
 {
  "id": "vitamin-b-complex",
  "name": "Vitamin B Complex",
  "category": "vitamin",
  "summary": "B12, B6 and B3 help the body turn food into energy.",
  "unit": "serving",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.08,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "None",
  "typicalAmount": 1
 },
 {
  "id": "vitamin-c",
  "name": "Vitamin C",
  "category": "vitamin",
  "summary": "Antioxidant that supports the immune system and iron absorption.",
  "unit": "serving",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.05,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 100
  },
  "antioxidants": "High",
  "typicalAmount": 1,
  "servingSize": "100 mg"
 },
 {
  "id": "coq10",
  "name": "Coenzyme Q10",
  "category": "antioxidant",
  "summary": "Antioxidant that takes part in cellular energy production.",
  "unit": "serving",
  "basis": 1,
  "nutrition": {
   "caffeine": 0,
   "calories": 0,
   "cost": 0.15,
   "sugar": 0,
   "protein": 0,
   "vitaminC": 0
  },
  "antioxidants": "Very High",
  "typicalAmount": 1,
  "servingSize": "50 mg"
 }
];

export const GUIDE = [
 {
  "title": "Balancing a Recipe",
  "entries": [
   {
    "title": "Base, 60–70%",
    "text": "Filtered water, or coconut water for electrolytes. Coconut water adds about 4 g of sugar per 100 ml, so mix the two to stay under the sugar target."
   },
   {
    "title": "Energy blend, 15–20%",
    "text": "Green tea, yerba mate or guarana. At the strengths listed in this app, that share gives about 40 mg of caffeine at most. Reaching 80 mg takes about 100 ml of guarana extract in a 250 ml drink, or a more concentrated extract."
   },
   {
    "title": "Flavor, 10–15%",
    "text": "Citrus, ginger and mint."
   },
   {
    "title": "Sweetener",
    "text": "A fraction of a gram of stevia or monk fruit is usually enough."
   },
   {
    "title": "Extras",
    "text": "Vitamins, electrolytes and antioxidants."
   }
  ]
 },
 {
  "title": "Targets per 250 ml",
  "entries": [
   {
    "title": "Caffeine",
    "text": "80–150 mg. The FDA cites 400 mg a day, from all sources, as the limit for most healthy adults. Children, pregnant people and anyone sensitive to caffeine need less or none."
   },
   {
    "title": "Sugar",
    "text": "0–5 g."
   },
   {
    "title": "Calories",
    "text": "10–30 kcal."
   },
   {
    "title": "Vitamins",
    "text": "50–100% of the recommended daily amount of B vitamins and vitamin C."
   }
  ]
 },
 {
  "title": "Energy Sources",
  "entries": [
   {
    "title": "Green Tea Extract",
    "text": "Contains caffeine and L-theanine, and is rich in the antioxidant EGCG. Use 50–100 ml."
   },
   {
    "title": "Yerba Mate",
    "text": "Contains caffeine, theobromine and theophylline. Use 30–60 ml."
   },
   {
    "title": "Guarana",
    "text": "The most concentrated caffeine source here, with tannins that taste bitter. Start with 5–15 ml."
   },
   {
    "title": "Ginseng",
    "text": "A caffeine-free herb, traditionally used for clarity and endurance. Use 10–20 ml."
   }
  ]
 },
 {
  "title": "Flavors",
  "entries": [
   {
    "title": "Citrus",
    "text": "Lemon, lime or grapefruit bring acidity and vitamin C. Use 20–40 ml."
   },
   {
    "title": "Ginger",
    "text": "Warm and spicy. Use 5–15 ml."
   },
   {
    "title": "Mint",
    "text": "Cooling and fresh. Use 10–20 ml."
   }
  ]
 },
 {
  "title": "Electrolytes",
  "entries": [
   {
    "title": "Coconut Water",
    "text": "A natural source of potassium, sodium and magnesium. Use 50–100 ml."
   },
   {
    "title": "Sea Salt",
    "text": "Adds sodium and lifts other flavors. Use a pinch, 0.5–1 g."
   },
   {
    "title": "Magnesium Citrate",
    "text": "Use 0.1–0.2 g."
   }
  ]
 },
 {
  "title": "Sweeteners",
  "entries": [
   {
    "title": "Stevia",
    "text": "Calorie-free and 200–300 times sweeter than sugar. Use 0.1–0.3 g."
   },
   {
    "title": "Monk Fruit Extract",
    "text": "Calorie-free. Use 0.2–0.5 g."
   },
   {
    "title": "Agave Nectar",
    "text": "One tablespoon (15 ml) has about 15 g of sugar, three times the target, so use 5 ml or less."
   }
  ]
 },
 {
  "title": "Vitamins and Antioxidants",
  "entries": [
   {
    "title": "Vitamin B Complex",
    "text": "B vitamins help the body turn food into energy."
   },
   {
    "title": "Vitamin C",
    "text": "An antioxidant that supports the immune system and iron absorption. Use 50–200 mg."
   },
   {
    "title": "Coenzyme Q10",
    "text": "Takes part in cellular energy production. Use 30–100 mg."
   }
  ]
 },
 {
  "title": "Improving Taste",
  "entries": [
   {
    "title": "Balance acidity",
    "text": "Use lemon or lime, aiming for a pH of 3.5–4.0."
   },
   {
    "title": "Mask bitterness",
    "text": "Sweeteners soften the bitter notes of caffeine sources. Cold brewing extracts fewer of them."
   },
   {
    "title": "Layer flavors",
    "text": "Combine notes such as citrus, mint and ginger."
   },
   {
    "title": "Adjust texture",
    "text": "Try light carbonation, or a very small amount of xanthan gum for a smoother feel."
   }
  ]
 },
 {
  "title": "Packaging",
  "entries": [
   {
    "title": "Foil-lined paper cups",
    "text": "The foil layer is a good barrier and helps drinks stay cold. Lined cups are harder to recycle than plain paper, so check local facilities before making environmental claims."
   },
   {
    "title": "What to look for",
    "text": "Food-grade lining, a reliable seal, BPA-free materials, and double walls for more insulation."
   }
  ]
 }
];

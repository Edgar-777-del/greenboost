![GreenBoost: create plant-based energy drink recipes on your phone](docs/preview.png)

# GreenBoost

Create plant-based energy drink recipes and see the caffeine, calories, sugar and cost as you build them. GreenBoost runs in the browser, installs on iPhone and Android, and works offline.

**[Open GreenBoost](https://edgar-777-del.github.io/greenboost/)**

## What it does

- **Recipes:** combine 18 ingredients and see the totals change as you adjust the amounts.
- **Batch size:** scale a recipe up or down without redoing the maths.
- **Cost:** see what a recipe costs, in your own currency and with your own prices.
- **Comparison:** check a recipe, or a drink from the shop, against targets per 250 ml.
- **Guide:** read short articles on energy sources, sweeteners, flavors and packaging.
- **Notes and sharing:** write down how a recipe tasted and send it to someone.

Recipes are saved only on your device. There is no account.

## Install it on your phone

| Phone | Steps |
| --- | --- |
| iPhone | Open the link in Safari, tap **Share**, then **Add to Home Screen**. |
| Android | Open the link in Chrome, then tap **Install**, or choose **Add to Home screen** in the menu. |

## Run it on your computer

The app is plain HTML, CSS and JavaScript, so there is nothing to build.

```bash
git clone https://github.com/Edgar-777-del/greenboost.git
cd greenboost
python3 -m http.server 8000
```

Then open `http://localhost:8000`. To run the tests, use Node.js 20 or newer:

```bash
npm test
```

## Files

| File | Purpose |
| --- | --- |
| `app.js` | Screens and saving |
| `model.js` | Recipe, price and comparison calculations |
| `data.js` | Ingredients and guide articles |
| `ui.js` | Shared buttons, dialogs and fields |
| `sw.js` | Offline support |
| `tests/` | Tests for the calculations |

## Good to know

The nutrition figures and prices are estimates for planning a recipe. They are not medical advice or a food safety check.

© 2026 Edgar Tshatshu

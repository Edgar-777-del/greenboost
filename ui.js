// Small building blocks. Text is always inserted as text, never as HTML.
import { parseNumber } from "./model.js";

export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "value") node.value = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

const plain = (n, decimals) => String(Number(n.toFixed(decimals)));

/** A number box that reports valid values as you type and restores the last value if left invalid. */
export function numberField({ label, value, unit, allowsZero = false, decimals = 3, onInput, onDone }) {
  const read = (text) => {
    const number = parseNumber(text);
    return number === null || (number === 0 && !allowsZero) ? null : number;
  };
  let last = value;
  const input = h("input", {
    class: "number", type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": `${label}, ${unit}`, value: plain(value, decimals),
    onfocus: () => input.select(),
    oninput: () => {
      const number = read(input.value);
      input.classList.toggle("bad", number === null);
      input.setAttribute("aria-invalid", String(number === null));
      if (number !== null) onInput(number);
    },
    onkeydown: (event) => { if (event.key === "Enter") input.blur(); },
    onchange: () => {
      const number = read(input.value);
      if (number !== null) last = number;
      else {
        input.value = plain(last, decimals);
        input.classList.remove("bad");
        input.removeAttribute("aria-invalid");
        onInput(last);
      }
      onDone?.();
    },
  });
  return [input, h("span", { class: "unit", "aria-hidden": "true" }, unit)];
}

function show(dialog) {
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

/** A sheet from the bottom. `body(rerender)` returns its content. */
export function sheet({ title, body, done = "Done", onDone, cancel, onClose }) {
  const content = h("div", { class: "sheet" });
  const render = () => content.replaceChildren(...[body(render)].flat(Infinity).filter(Boolean));
  render();
  const close = () => dialog.close();
  const dialog = h("dialog", { "aria-label": title, onclose: () => onClose?.() },
    h("div", { class: "sheet-head" },
      cancel ? h("button", { onclick: close }, "Cancel") : h("span", { style: "width:72px" }),
      h("h1", {}, title),
      h("button", { onclick: () => { onDone?.(); close(); } }, done)),
    content);
  return show(dialog);
}

/** A small question. Each action is `{ label, run, danger }`. */
export function ask({ title, message, field, actions }) {
  const input = field ? h("input", { class: "text", type: "text", "aria-label": field.label, placeholder: field.label, value: field.value, maxlength: 80 }) : null;
  const buttons = actions.map(({ label, run, danger }) =>
    h("button", { class: danger ? "danger" : "primary", onclick: () => { dialog.close(); run(input?.value.trim()); } }, label));
  const check = () => buttons.forEach((button) => { button.disabled = Boolean(input) && !input.value.trim(); });
  input?.addEventListener("input", check);
  input?.addEventListener("keydown", (event) => { if (event.key === "Enter" && actions.length === 1 && !buttons[0].disabled) buttons[0].click(); });
  check();
  const dialog = h("dialog", { class: "small", "aria-label": title },
    h("div", { class: "sheet" }, h("h1", {}, title), message && h("p", { class: "dim" }, message), input, buttons,
      h("button", { onclick: () => dialog.close() }, "Cancel")));
  return show(dialog);
}

let statusTimer;
export function announce(text) {
  const status = document.getElementById("status");
  status.textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ""; }, 4000);
}

const ICONS = {
  recipe: "M9 3h6v3l2 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3z", saved: "M7 3h10v18l-5-4-5 4z",
  ingredients: "M20 4C9 3 4 8 5 17c9 2 15-3 15-13zM4 20 14 10", analyzer: "M5 20v-7M12 20V9M19 20V4", guide: "M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14",
};
export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}

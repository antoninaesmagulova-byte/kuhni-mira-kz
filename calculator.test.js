const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function node() {
  return {
    textContent: "",
    style: {},
    dataset: {},
    classList: { add() {}, remove() {} },
    append() {},
    replaceChildren() {},
    setAttribute() {},
    removeAttribute() {},
    addEventListener() {},
  };
}

function loadCalculator() {
  const elements = new Map();
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, node());
      return elements.get(selector);
    },
    createElement: node,
  };
  const window = {};
  const context = vm.createContext({ window, document, Intl, Number, Math, String, Object, encodeURIComponent, structuredClone });
  for (const file of ["calculator-config.js", "calculator.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, file), "utf8"), context, { filename: file });
  }
  return window.KitchenCalculator;
}

test("preliminary calculation uses modules and whole countertop pieces", () => {
  const calculator = loadCalculator();
  assert.equal(calculator.calculate().moduleCount, 5);
  assert.equal(calculator.calculate().subtotal, 493000);
  assert.equal(calculator.calculate().total, 899400);
  const ldsp = calculator.getState();
  ldsp.facade = "ldsp";
  assert.equal(calculator.calculate(ldsp).parts.facade, 75000);
  assert.equal(calculator.calculate(ldsp).total, 809400);

  const corner = calculator.getState();
  corner.layout = "corner";
  assert.equal(calculator.calculate(corner).moduleCount, 9);
  assert.equal(calculator.calculate(corner).countertopPieces, 2);
  assert.equal(calculator.calculate(corner).parts.layout, undefined);
  assert.equal(calculator.calculate(corner).subtotal, 896200);
  assert.equal(calculator.calculate(corner).total, 1625160);

  corner.countertop = "ldsp4";
  assert.equal(calculator.calculate(corner).parts.countertop, 126000);
  corner.countertop = "stone";
  assert.equal(calculator.calculate(corner).parts.countertop, 800000);
});

test("known extras and WhatsApp summary match the selected configuration", () => {
  const calculator = loadCalculator();
  const selection = calculator.getState();
  selection.facade = "enamel";
  selection.extras.drawers = 2;
  selection.extras.dryer = true;
  const quote = calculator.calculate(selection);
  assert.equal(quote.parts.facade, 225000);
  assert.equal(quote.parts.extras, 17600);
  assert.equal(quote.subtotal, 610600);
  assert.equal(quote.total, 1111080);
  assert.equal(quote.extras.find((item) => item.id === "drawers").label, "Выдвижной ящик");
  const message = calculator.whatsappText(calculator.calculate());
  assert.match(message, /демонстрационн/);
  assert.match(message, /Предварительная стоимость: 899\s400 ₸/);
  assert.doesNotMatch(message, /Коэффициент:|Сумма позиций:|Доставка по Уральску:/);
  assert.doesNotMatch(message, /Цвет фасадов:|Вырез под мойку|отходов/);
});

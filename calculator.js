(() => {
  "use strict";

  const config = window.KITCHEN_CALCULATOR_PRICES;
  const form = document.querySelector("#kitchen-calculator");
  if (!form || !config) return;

  const $ = (selector) => document.querySelector(selector);
  const money = (value) => `${new Intl.NumberFormat("ru-RU").format(value)} ${config.currencySymbol}`;
  const meters = (value) => new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(value);
  const multiplier = () => new Intl.NumberFormat("ru-RU").format(config.priceMultiplier);
  const find = (items, id) => items.find((item) => item.id === id);
  const state = {
    layout: "straight",
    dimensions: { ...config.dimensions.defaultsCm },
    facade: "film",
    countertop: "ldsp3",
    hardware: "dtc",
    extras: Object.fromEntries(config.extras.map((item) => [item.id, item.type === "count" ? 0 : false])),
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function radioCard(group, item, kind) {
    const label = element("label", `calculator-choice ${kind}-choice`);
    const input = element("input");
    input.type = "radio";
    input.name = group;
    input.value = item.id;
    input.checked = state[group] === item.id;
    label.append(input);

    if (kind === "layout") {
      const diagram = element("span", `plan-diagram plan-${item.id}`);
      diagram.setAttribute("aria-hidden", "true");
      diagram.append(element("i"), element("i"), element("i"));
      label.append(diagram);
    } else if (item.swatch) {
      const swatch = element("span", "choice-swatch");
      swatch.style.backgroundColor = item.swatch;
      swatch.setAttribute("aria-hidden", "true");
      label.append(swatch);
    }

    const copy = element("span", "choice-copy");
    copy.append(element("strong", "", item.label));
    if (item.detail) copy.append(element("small", "", item.detail));
    label.append(copy);
    return label;
  }

  function renderChoices() {
    const groups = [
      ["#calc-layouts", "layout", config.layouts, "layout"],
      ["#calc-facades", "facade", config.facades, "facade"],
      ["#calc-countertops", "countertop", config.countertops, "material"],
      ["#calc-hardware", "hardware", config.hardware, "material"],
    ];
    groups.forEach(([selector, group, items, kind]) => {
      const target = $(selector);
      target.replaceChildren(...items.map((item) => radioCard(group, item, kind)));
    });
  }

  function renderDimensions() {
    const layout = find(config.layouts, state.layout);
    const target = $("#calc-dimensions");
    target.replaceChildren(...layout.sides.map((side, index) => {
      const label = element("label", "dimension-field");
      label.append(element("span", "", `Сторона ${side}${index === 0 ? " · основная" : ""}`));
      const control = element("span", "dimension-control");
      const input = element("input");
      input.type = "number";
      input.name = `side-${side}`;
      input.min = String(config.dimensions.minCm);
      input.max = String(config.dimensions.maxCm);
      input.step = String(config.dimensions.stepCm);
      input.inputMode = "numeric";
      input.required = true;
      input.value = String(state.dimensions[side]);
      control.append(input, element("span", "", "см"));
      label.append(control);
      return label;
    }));
  }

  function renderExtras() {
    const target = $("#calc-extras");
    target.replaceChildren(...config.extras.map((item) => {
      if (item.type === "checkbox") {
        const label = element("label", "extra-row");
        const input = element("input");
        input.type = "checkbox";
        input.name = item.id;
        input.checked = state.extras[item.id];
        label.append(input, element("span", "extra-name", item.label), element("span", "extra-price", `+ ${money(item.price)}`));
        return label;
      }

      const row = element("div", "extra-row extra-count");
      const id = `extra-${item.id}`;
      const label = element("label", "extra-name", item.label);
      label.htmlFor = id;
      const controls = element("span", "count-controls");
      const minus = element("button", "count-button", "−");
      minus.type = "button";
      minus.dataset.extra = item.id;
      minus.dataset.direction = "-1";
      minus.setAttribute("aria-label", `Уменьшить: ${item.label}`);
      const input = element("input");
      input.type = "number";
      input.id = id;
      input.name = item.id;
      input.min = "0";
      input.max = String(item.max);
      input.step = "1";
      input.inputMode = "numeric";
      input.value = String(state.extras[item.id]);
      const plus = element("button", "count-button", "+");
      plus.type = "button";
      plus.dataset.extra = item.id;
      plus.dataset.direction = "1";
      plus.setAttribute("aria-label", `Увеличить: ${item.label}`);
      controls.append(minus, input, plus);
      row.append(label);
      if (!item.hideUnitPrice) row.append(element("span", "extra-unit-price", `${money(item.price)} / шт.`));
      row.append(controls);
      return row;
    }));
  }

  function calculate(current = state) {
    const layout = find(config.layouts, current.layout);
    const facade = find(config.facades, current.facade);
    const countertop = find(config.countertops, current.countertop);
    const hardware = find(config.hardware, current.hardware);
    if (!layout || !facade || !countertop || !hardware) return { error: "Выберите параметры кухни." };

    for (const side of layout.sides) {
      const cm = Number(current.dimensions[side]);
      if (!Number.isFinite(cm) || cm < config.dimensions.minCm || cm > config.dimensions.maxCm) {
        return { error: `Укажите сторону ${side} от ${config.dimensions.minCm} до ${config.dimensions.maxCm} см.` };
      }
    }

    const extras = [];
    for (const item of config.extras) {
      const value = current.extras[item.id];
      if (item.type === "count" && (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > item.max)) {
        return { error: `Укажите количество «${item.label}» от 0 до ${item.max}.` };
      }
      const quantity = item.type === "count" ? Number(value) : Number(Boolean(value));
      extras.push({ ...item, quantity, total: quantity * item.price });
    }

    const lengthCm = layout.sides.reduce((sum, side) => sum + Number(current.dimensions[side]), 0);
    const lengthM = lengthCm / 100;
    // Module count is provisional until the company supplies its actual module schedule.
    const moduleCount = layout.sides.reduce((sum, side) =>
      sum + Math.ceil(Number(current.dimensions[side]) / config.moduleWidthCm), 0);
    const countertopPieces = countertop.pieceMeters
      ? layout.sides.reduce((sum, side) => sum + Math.ceil(Number(current.dimensions[side]) / 100 / countertop.pieceMeters), 0)
      : 0;
    const parts = {
      base: moduleCount * config.basePerModule,
      facade: moduleCount * facade.perModule,
      countertop: countertop.pieceMeters ? countertopPieces * countertop.price : Math.round(lengthM * countertop.perMeter),
      hardware: moduleCount * hardware.perModule,
      extras: extras.reduce((sum, item) => sum + item.total, 0),
    };
    const subtotal = Object.values(parts).reduce((sum, value) => sum + value, 0);
    const rawTotal = subtotal * config.priceMultiplier + config.deliveryPrice;
    const total = Math.round(rawTotal / config.roundTo) * config.roundTo;
    return { layout, facade, countertop, hardware, extras, lengthM, moduleCount, countertopPieces, parts, subtotal, total };
  }

  function summaryRow(label, value) {
    const row = element("div", "summary-row");
    row.append(element("dt", "", label), element("dd", "", value));
    return row;
  }

  function whatsappText(quote) {
    const dimensions = quote.layout.sides.map((side) => `${side}: ${state.dimensions[side]} см`).join(", ");
    const selectedExtras = quote.extras.filter((item) => item.quantity).map((item) =>
      `${item.label}${item.type === "count" ? `: ${item.quantity} шт.` : ""}`,
    );
    return [
      "Здравствуйте! Хочу обсудить кухню по предварительному расчёту с сайта «Кухни мира».",
      `Планировка: ${quote.layout.label}`,
      `Размеры: ${dimensions} (общая длина ${meters(quote.lengthM)} м, ориентировочно ${quote.moduleCount} модулей)`,
      `Фасады: ${quote.facade.label}`,
      `Столешница: ${quote.countertop.label}${quote.countertopPieces ? `, ${quote.countertopPieces} шт.` : ""}`,
      `Фурнитура: ${quote.hardware.label}`,
      `Дополнительные опции: ${selectedExtras.length ? selectedExtras.join(", ") : "нет"}`,
      `Сумма позиций: ${money(quote.subtotal)}`,
      `Коэффициент: ×${multiplier()}`,
      `Доставка по Уральску: ${money(config.deliveryPrice)}`,
      `Предварительный ориентир (часть ставок демонстрационная): ${money(quote.total)}`,
      "Стоимость модулей, фурнитуры и некоторых опций пока рассчитана по демонстрационным ставкам. Точная стоимость после замера и согласования проекта; доставка за пределы Уральска рассчитывается отдельно.",
    ].join("\n");
  }

  function update() {
    const quote = calculate();
    const total = $("#calc-total");
    const summary = $("#calc-summary");
    const error = $("#calc-error");
    const link = $("#calc-whatsapp");
    if (quote.error) {
      total.textContent = "—";
      summary.replaceChildren();
      error.textContent = quote.error;
      error.hidden = false;
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      return;
    }

    error.hidden = true;
    total.textContent = money(quote.total);
    total.classList.remove("is-updating");
    void total.offsetWidth;
    total.classList.add("is-updating");
    const selectedExtras = quote.extras.filter((item) => item.quantity);
    const extrasText = selectedExtras.length
      ? selectedExtras.map((item) => `${item.label}${item.type === "count" ? ` × ${item.quantity}` : ""}`).join(", ")
      : "Без дополнительных опций";
    summary.replaceChildren(
      summaryRow("Планировка", quote.layout.label),
      summaryRow("Размеры", quote.layout.sides.map((side) => `${side} ${state.dimensions[side]} см`).join(" · ")),
      summaryRow("Общая длина", `${meters(quote.lengthM)} м`),
      summaryRow("Ориентировочно модулей", String(quote.moduleCount)),
      summaryRow("Фасады", quote.facade.label),
      summaryRow("Столешница", `${quote.countertop.label}${quote.countertopPieces ? ` · ${quote.countertopPieces} шт.` : ""}`),
      summaryRow("Фурнитура", quote.hardware.label),
      summaryRow("Дополнительно", extrasText),
      summaryRow("Сумма позиций", money(quote.subtotal)),
      summaryRow("Коэффициент", `×${multiplier()}`),
      summaryRow("Доставка по Уральску", money(config.deliveryPrice)),
    );
    link.href = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(whatsappText(quote))}`;
    link.removeAttribute("aria-disabled");
  }

  form.addEventListener("input", (event) => {
    const input = event.target;
    if (input.type === "radio") {
      state[input.name] = input.value;
      if (input.name === "layout") renderDimensions();
    } else if (input.name.startsWith("side-")) {
      state.dimensions[input.name.slice(5)] = input.value === "" ? NaN : input.valueAsNumber;
    } else if (input.type === "checkbox") {
      state.extras[input.name] = input.checked;
    } else if (input.type === "number") {
      state.extras[input.name] = input.value === "" ? NaN : input.valueAsNumber;
    }
    update();
  });

  form.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-extra]");
    if (!button) return;
    const item = find(config.extras, button.dataset.extra);
    const current = Number.isFinite(state.extras[item.id]) ? Number(state.extras[item.id]) : 0;
    state.extras[item.id] = Math.max(0, Math.min(item.max, current + Number(button.dataset.direction)));
    form.elements[item.id].value = String(state.extras[item.id]);
    update();
  });

  form.addEventListener("submit", (event) => event.preventDefault());
  $("#calc-whatsapp").addEventListener("click", (event) => {
    if (!event.currentTarget.hasAttribute("href")) event.preventDefault();
  });

  renderChoices();
  renderDimensions();
  renderExtras();
  update();
  window.KitchenCalculator = { calculate, getState: () => structuredClone(state), whatsappText };
})();

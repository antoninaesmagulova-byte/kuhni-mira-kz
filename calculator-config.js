// Demo tariffs in KZT. Replace these values with the approved company price list.
window.KITCHEN_CALCULATOR_PRICES = {
  currency: "KZT",
  currencySymbol: "₸",
  roundTo: 1000,
  whatsapp: "77025630603",
  basePerMeter: 82000,
  layouts: [
    { id: "straight", label: "Прямая", sides: ["A"], surcharge: 0 },
    { id: "corner", label: "Угловая", sides: ["A", "B"], surcharge: 45000 },
    { id: "u", label: "П-образная", sides: ["A", "B", "C"], surcharge: 90000 },
  ],
  dimensions: { minCm: 120, maxCm: 800, stepCm: 1, defaultsCm: { A: 300, B: 200, C: 200 } },
  facades: [
    { id: "ldsp", label: "ЛДСП Egger / Lamarty", detail: "Практичная фактура", swatch: "#c2aa89", perMeter: 62000 },
    { id: "film", label: "МДФ в плёнке", detail: "Мягкая матовая поверхность", swatch: "#ddd7ca", perMeter: 98000 },
    { id: "paint", label: "МДФ в краске", detail: "Ровный цвет и фрезеровка", swatch: "#a5a9a0", perMeter: 142000 },
  ],
  colors: [
    { id: "milk", label: "Молочный", swatch: "#eee9df", multiplier: 1 },
    { id: "sand", label: "Песочный", swatch: "#c8b49a", multiplier: 1 },
    { id: "sage", label: "Шалфей", swatch: "#8c9a88", multiplier: 1 },
    { id: "graphite", label: "Графит", swatch: "#42494b", multiplier: 1 },
    { id: "wood", label: "Дерево", swatch: "#9c7353", multiplier: 1 },
  ],
  countertops: [
    { id: "ldsp", label: "ЛДСП", detail: "Постформинг", swatch: "#c3ab8d", perMeter: 18000 },
    { id: "hpl", label: "Компакт-плита HPL", detail: "Тонкий профиль", swatch: "#454541", perMeter: 48000 },
    { id: "stone", label: "Искусственный камень", detail: "Grandex и аналоги", swatch: "#e5e2dc", perMeter: 89000 },
  ],
  hardware: [
    { id: "boyard", label: "BOYARD", detail: "Практичный выбор", perMeter: 16000 },
    { id: "dtc", label: "DTC", detail: "Плавный ход", perMeter: 26000 },
    { id: "blum", label: "BLUM", detail: "Премиальная фурнитура", perMeter: 46000 },
  ],
  extras: [
    { id: "lighting", label: "Подсветка рабочей зоны", type: "checkbox", price: 48000 },
    { id: "drawers", label: "Выдвижные ящики", type: "count", price: 22000, max: 12 },
    { id: "tallUnits", label: "Пеналы", type: "count", price: 125000, max: 4 },
    { id: "dryer", label: "Сушка для посуды", type: "checkbox", price: 28000 },
    { id: "waste", label: "Выдвижная система для отходов", type: "checkbox", price: 36000 },
    { id: "sinkCutout", label: "Вырез под мойку", type: "checkbox", price: 18000 },
  ],
};

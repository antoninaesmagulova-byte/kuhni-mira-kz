// Preliminary KZT rates. Module and hardware rates remain demo values until the full price list arrives.
window.KITCHEN_CALCULATOR_PRICES = {
  currency: "KZT",
  currencySymbol: "₸",
  roundTo: 1,
  priceMultiplier: 2,
  deliveryPrice: 12000,
  whatsapp: "77025630603",
  moduleWidthCm: 60, // Demo estimate of module count; replace with actual module schedule.
  basePerModule: 49200, // Demo carcass/assembly rate, not an approved company price.
  layouts: [
    { id: "straight", label: "Прямая", sides: ["A"] },
    { id: "corner", label: "Угловая", sides: ["A", "B"] },
    { id: "u", label: "П-образная", sides: ["A", "B", "C"] },
  ],
  dimensions: { minCm: 120, maxCm: 800, stepCm: 1, defaultsCm: { A: 300, B: 200, C: 200 } },
  facades: [
    { id: "ldsp", label: "ЛДСП", detail: "Практичная фактура", swatch: "#c2aa89", perModule: 18000 },
    { id: "film", label: "МДФ в плёнке", detail: "Мягкая матовая поверхность", swatch: "#ddd7ca", perModule: 25000 },
    { id: "enamel", label: "МДФ в эмали", detail: "Ровный цвет и фрезеровка", swatch: "#a5a9a0", perModule: 45000 },
  ],
  countertops: [
    { id: "ldsp3", label: "ЛДСП · 3 м", detail: "44 000 ₸ за штуку", swatch: "#c3ab8d", pieceMeters: 3, price: 44000 },
    { id: "ldsp4", label: "ЛДСП · 4 м", detail: "63 000 ₸ за штуку", swatch: "#c3ab8d", pieceMeters: 4, price: 63000 },
    { id: "stone", label: "Искусственный камень", detail: "160 000 ₸ за погонный метр", swatch: "#e5e2dc", perMeter: 160000 },
  ],
  hardware: [
    { id: "boyard", label: "BOYARD", detail: "Демоцена", perModule: 9600 },
    { id: "dtc", label: "DTC", detail: "Демоцена", perModule: 15600 },
    { id: "blum", label: "BLUM", detail: "Демоцена", perModule: 27600 },
  ],
  extras: [
    { id: "lighting", label: "Подсветка рабочей зоны", type: "checkbox", price: 48000, demo: true },
    { id: "drawers", label: "Сборка выдвижных ящиков", type: "count", price: 2000, max: 12 },
    { id: "tallUnits", label: "Пеналы", type: "count", price: 125000, max: 4, demo: true },
    { id: "dryer", label: "Сушка для посуды", type: "checkbox", price: 13600 },
  ],
};

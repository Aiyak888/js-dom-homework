// задание 2: цена со скидкой

// скидка зависит от количества, правила идут от большего порога к меньшему,
// поэтому сработает только одна и скидки не складываются
export function getDiscountPercent(quantity) {
  if (quantity >= 10) {
    return 15;
  }
  if (quantity >= 5) {
    return 10;
  }
  return 0;
}

function checkNumber(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${name} должно быть числом, получено: ${typeof value} (${value})`);
  }
}

export function calculateOrder(quantity, unitPrice) {
  checkNumber(quantity, "quantity");
  checkNumber(unitPrice, "unitPrice");

  if (!Number.isInteger(quantity)) {
    throw new Error("quantity должно быть целым числом");
  }
  if (quantity < 0) {
    throw new Error("quantity не может быть отрицательным");
  }
  if (unitPrice < 0) {
    throw new Error("unitPrice не может быть отрицательным");
  }

  const discount = getDiscountPercent(quantity);
  const subtotal = quantity * unitPrice;
  // считаем в процентах и округляем до копеек
  const total = Math.round(subtotal * (100 - discount)) / 100;

  return { quantity, unitPrice, discount, subtotal, total };
}

// один расчет в цикле для набора количеств, ошибки не ломают остальные
export function calculateMany(quantities, unitPrice) {
  const results = [];
  for (const quantity of quantities) {
    try {
      results.push({ ok: true, ...calculateOrder(quantity, unitPrice) });
    } catch (error) {
      results.push({ ok: false, quantity, error: error.message });
    }
  }
  return results;
}

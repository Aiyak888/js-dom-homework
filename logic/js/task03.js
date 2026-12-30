// задание 3: calculateTotal(prices)
//
// параметры: prices, массив чисел (цены)
// результат: число, сумма цен, округленная до копеек
// граничные случаи:
//   1. пустой массив дает 0
//   2. дробные цены: 0.1 + 0.2 дает 0.3, а не 0.30000000000000004
// исходный массив не меняется, глобальных данных нет
export function calculateTotal(prices) {
  if (!Array.isArray(prices)) {
    throw new Error("prices должен быть массивом");
  }

  let sum = 0;
  for (const price of prices) {
    if (typeof price !== "number" || !Number.isFinite(price)) {
      throw new Error(`цена должна быть числом, получено: ${price}`);
    }
    sum += price;
  }

  return Math.round(sum * 100) / 100;
}

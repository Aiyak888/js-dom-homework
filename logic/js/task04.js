// задание 4: map, filter, find

// только бесплатные
export function getFreeResources(resources) {
  return resources.filter((item) => item.free);
}

// только названия
export function getTitles(resources) {
  return resources.map((item) => item.title);
}

// запись по id, если не нашли, вернем null
export function findResourceById(resources, id) {
  const found = resources.find((item) => item.id === id);
  return found ?? null;
}

// сколько ресурсов в каждой категории
export function countByCategory(resources) {
  const counts = {};
  for (const { category } of resources) {
    counts[category] = (counts[category] ?? 0) + 1;
  }
  return counts;
}

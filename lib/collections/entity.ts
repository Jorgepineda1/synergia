type EntityWithId = {
  id: number;
};

export function uniqueById<Entity extends EntityWithId>(items: Entity[]) {
  const uniqueItems = new Map<number, Entity>();

  items.forEach((item) => {
    if (!uniqueItems.has(item.id)) {
      uniqueItems.set(item.id, item);
    }
  });

  return Array.from(uniqueItems.values());
}

export function sortByNumericId<Entity extends EntityWithId>(items: Entity[]) {
  return [...items].sort((left, right) => left.id - right.id);
}

export function appendSortedById<Entity extends EntityWithId>(
  items: Entity[],
  item: Entity
) {
  return sortByNumericId([...items, item]);
}

export function replaceSortedById<Entity extends EntityWithId>(
  items: Entity[],
  item: Entity
) {
  return sortByNumericId(
    items.map((currentItem) => (currentItem.id === item.id ? item : currentItem))
  );
}

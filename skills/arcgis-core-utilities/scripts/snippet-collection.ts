// snippet-collection.ts — the SDK's observable Collection type. Smoke-tested.
import Collection from "@arcgis/core/core/Collection.js";

const numbers = new Collection<number>([1, 2, 3]);
numbers.add(4);
numbers.addMany([5, 6]);

const evens = numbers.filter((n) => n % 2 === 0);
console.log(evens.toArray());

// 5.2: findLast / findLastIndex, like Array.prototype.
const lastEven = numbers.findLast((n) => n % 2 === 0); // 6
const lastEvenIndex = numbers.findLastIndex((n) => n % 2 === 0); // 5

export { numbers, evens, lastEven, lastEvenIndex };

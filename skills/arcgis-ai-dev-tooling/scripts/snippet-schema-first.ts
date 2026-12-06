// snippet-schema-first.ts — read the layer schema before writing a where clause. Run against SDK 5.2.12.
// Measured on the sample service: a guessed field ("POPULATION") rejects with only "Failed to execute query.".
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

export async function countWhere(url: string, wanted: RegExp, op: string, value: number): Promise<number> {
  const layer = new FeatureLayer({ url });
  await layer.load();
  const field = layer.fields.find((f) => wanted.test(f.name) || wanted.test(f.alias ?? ""));
  if (!field) {
    const names = layer.fields.map((f) => f.name).join(", ");
    throw new Error(`No field matches ${wanted}. Fields: ${names}`);
  }
  return layer.queryFeatureCount({ where: `${field.name} ${op} ${value}` });
}

// countWhere("https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0", /pop/i, ">", 1_000_000) → 9

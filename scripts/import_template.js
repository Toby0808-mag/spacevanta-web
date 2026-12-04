#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sources = [
  { file: "data/catalog_products.json", target: "catalog_items", sourceTable: "products", idFields: ["product_id", "id"] },
  { file: "data/catalog_collections.json", target: "catalog_items", sourceTable: "collections", idFields: ["collection_id", "id"] },
  { file: "data/bundle_pool_products.json", target: "bundle_items", sourceTable: "pool_products", idFields: ["product_id", "id"] },
  { file: "data/bundle_tiers.json", target: "bundle_items", sourceTable: "tiers", idFields: ["id", "cycle_id"] }
];

const sqlString = (value) => value == null ? "NULL" : `'${String(value).replaceAll("'", "''")}'`;
const sqlInteger = (value) => value == null || !/^\d+$/.test(String(value))
  ? "NULL"
  : `CAST(${sqlString(value)} AS INTEGER)`;
const extractRows = (document, file) => {
  // D1 query exports are commonly a one-element array containing { results: [...] }.
  const rootValue = Array.isArray(document) && document.length === 1 ? document[0] : document;
  const rows = Array.isArray(rootValue) ? rootValue : rootValue?.results;
  if (!Array.isArray(rows)) throw new Error(`${file}: expected an array or a D1 { results: [...] } export`);
  return rows;
};

const statements = [];
for (const source of sources) {
  const document = JSON.parse(fs.readFileSync(path.join(root, source.file), "utf8"));
  for (const row of extractRows(document, source.file)) {
    const idField = source.idFields.find((field) => row[field] != null);
    const handle = row.handle ?? row.slug ?? null;
    const title = row.title ?? row.name ?? null;
    statements.push(
      `INSERT INTO ${source.target} (source_table, source_id, handle, title, payload) VALUES (` +
      `${sqlString(source.sourceTable)}, ${idField ? sqlInteger(row[idField]) : "NULL"}, ` +
      `${sqlString(handle)}, ${sqlString(title)}, ${sqlString(JSON.stringify(row))});`
    );
  }
}

process.stdout.write("-- Generated import template. Review and approve before execution.\n");
process.stdout.write(statements.join("\n") + "\n");

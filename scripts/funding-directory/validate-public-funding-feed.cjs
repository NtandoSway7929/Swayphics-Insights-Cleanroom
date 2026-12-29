#!/usr/bin/env node
/**
 * Validate only the public funding feed. Internal registry validation remains
 * in the private Swayphics-Insights-Research repository.
 */
const fs = require("node:fs");
const path = require("node:path");
const file = path.resolve(process.argv[2] || "data/funding-opportunities.json");
const payload = JSON.parse(fs.readFileSync(file, "utf8"));
if (!payload || payload.schema_version !== "1.0.0" || !Array.isArray(payload.records)) {
  throw new Error("Public feed must use schema_version 1.0.0 and contain a records array.");
}
const allowed = new Set([
  "id","slug","title","issuer_name","issuer_aliases","opportunity_identifier",
  "opportunity_type","primary_instrument","secondary_instruments","support_modalities","summary",
  "amount_min","amount_max","amount_currency","amount_description","amount_conditions","funding_purpose",
  "intake_status","opening_date","closing_date","closing_time","no_fixed_deadline",
  "applicant_types","business_stages","geography_scope","provinces","locations","sectors","target_groups",
  "mandatory_gates","scored_criteria","preferences","exclusions","preparation_checklist","compulsory_returnables",
  "application_steps","submission_method","official_links","evidence_items","verification_level",
  "verified_at","next_review_at","published_at","updated_at","correction_note",
  "publication_status","publicly_publishable"
]);
const https = value => {
  try { const url = new URL(value); return url.protocol === "https:" && !!url.hostname; }
  catch { return false; }
};
const ids = new Set(), slugs = new Set(), errors = [];
for (const record of payload.records) {
  const id = record?.id || "(missing id)";
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    errors.push(id + ": record must be an object.");
    continue;
  }
  for (const key of Object.keys(record)) if (!allowed.has(key)) errors.push(id + ": field is not allowed in the public feed: " + key);
  if (typeof record.id !== "string" || !record.id.trim() || ids.has(record.id)) errors.push(id + ": missing or duplicate id.");
  else ids.add(record.id);
  if (typeof record.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.slug) || slugs.has(record.slug)) errors.push(id + ": invalid or duplicate slug.");
  else slugs.add(record.slug);
  for (const key of ["title","issuer_name","summary"]) if (typeof record[key] !== "string" || !record[key].trim()) errors.push(id + ": " + key + " is required.");
  if (record.publication_status !== "PUB-PUBLISHED" || record.publicly_publishable !== true) errors.push(id + ": only explicitly approved published records may appear.");
  if (record.verification_level !== "VER-SECOND-REVIEWED") errors.push(id + ": independent second review is required.");
  if (!Array.isArray(record.official_links) || !record.official_links.some(link => link?.label && https(link.url))) errors.push(id + ": at least one labelled official HTTPS link is required.");
  if (!Array.isArray(record.evidence_items) || !record.evidence_items.some(item => item?.source_title && item?.source_issuer && https(item.url))) errors.push(id + ": primary-source HTTPS evidence is required.");
  if (typeof record.no_fixed_deadline !== "boolean") errors.push(id + ": no_fixed_deadline must be boolean.");
  for (const key of ["mandatory_gates","support_modalities","applicant_types","business_stages","sectors"]) if (!Array.isArray(record[key])) errors.push(id + ": " + key + " must be an array.");
}
if (errors.length) {
  console.error(JSON.stringify({file,records:payload.records.length,errors},null,2));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({file,records:payload.records.length,result:"PASS"},null,2));
}

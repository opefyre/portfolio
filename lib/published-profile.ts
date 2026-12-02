import { load } from "cheerio";
import type { Certification, Experience } from "./data";

/** Recover only already-public profile fields when a database quota blocks a build. */
export function publishedProfile(html: string, expectedName: string) {
  const $ = load(html);
  const people: Record<string, unknown>[] = [];
  const visit = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    const record = value as Record<string, unknown>;
    if (record["@type"] === "Person" && record.name === expectedName) people.push(record);
    Object.values(record).forEach(visit);
  };
  $('script[type="application/ld+json"]').each((_, node) => visit(JSON.parse($(node).text())));
  const credentials = people.find(person => Array.isArray(person.hasCredential))?.hasCredential;
  if (!Array.isArray(credentials)) throw new Error("Published profile identity or credentials missing");
  const certifications: Certification[] = credentials.map(item => {
    if (typeof item.name !== "string" || !item.name.trim()) throw new Error("Invalid published certification");
    return { name: item.name };
  });
  const experiences: Experience[] = $('.career-row').toArray().map(node => {
    const row = $(node);
    const company = row.find('.career-company').text().trim();
    const positions = row.find('.career-positions > li').toArray().map(position => ({
      title: $(position).find('.career-role').text().trim(),
      period: $(position).find('.career-when').text().trim(),
    }));
    if (!company || !positions.length || positions.some(position => !position.title || !position.period)) throw new Error("Incomplete published career record");
    const id = company === "Smart Factory Planning" ? "smart-factory-planning" : company.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return { id, company, positions };
  });
  for (const company of ["Snoonu", "British American Tobacco", "Unilever", "Smart Factory Planning"]) {
    if (!experiences.some(record => record.company === company)) throw new Error(`Missing published employer: ${company}`);
  }
  if (!certifications.length) throw new Error("Published certifications are empty");
  return { experiences, certifications };
}

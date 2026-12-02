import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { cert, deleteApp, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { about, site } from "../content/site";
import { publishedProfile } from "../lib/published-profile";

async function main() {
  const destination = path.join(process.cwd(), "content/profile.generated.json");
  const temporary = `${destination}.${process.pid}.tmp`;
  const app = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    ? initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)) })
    : initializeApp({ projectId: process.env.GOOGLE_CLOUD_PROJECT || "abosh-portfolio" });
  try {
    const db = getFirestore(app);
    let profile;
    try {
      const [experienceRows, certificationRows] = await Promise.all([
        db.collection("experiences").get(),
        db.collection("certifications").get(),
      ]);
      // Keep only the public fields the portfolio renders, never credentials or
      // unused database fields. Ordering and hidden-certificate rules stay intact.
      const experiences = experienceRows.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => Number((b as Record<string, unknown>).order) - Number((a as Record<string, unknown>).order))
        .map(row => {
          const data = row as Record<string, unknown>;
          if (typeof data.company !== "string" || !Array.isArray(data.positions)) throw new Error("Invalid experience record");
          return { id: row.id, company: data.company, positions: data.positions.map(position => {
            if (typeof position.title !== "string" || typeof position.period !== "string") throw new Error("Invalid career position");
            return { title: position.title, period: position.period };
          }) };
        });
      const certifications = certificationRows.docs
        .map(doc => {
          const name: unknown = doc.data().name;
          if (typeof name !== "string" || !name.trim()) throw new Error("Invalid certification record");
          return { name };
        })
        .filter(item => !about.hiddenCertifications.includes(item.name))
        .sort((a, b) => a.name.localeCompare(b.name));
      if (!experiences.length || !certifications.length) throw new Error("Public profile data is empty");
      profile = { experiences, certifications };
      console.log(`Prepared public profile: ${experiences.length} employers, ${certifications.length} certifications; two database queries.`);
    } catch (error) {
      if ((error as { code?: number }).code !== 8 || process.env.ABOSH_PRESERVE_PUBLISHED_PROFILE !== "1") throw error;
      const response = await fetch(`${site.url}/about/`, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error("Published profile could not be verified");
      profile = publishedProfile(await response.text(), site.name);
      console.warn("Profile database quota unavailable; preserving the verified profile currently published on abosh.io.");
    }
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(temporary, JSON.stringify(profile, null, 2));
    await rename(temporary, destination);
  } finally {
    await rm(temporary, { force: true });
    await deleteApp(app);
  }
}

main().catch(error => {
  console.error("Public profile preparation failed", error.code ?? error.name);
  process.exitCode = 1;
});

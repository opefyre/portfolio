import "server-only";
import { cache } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Prebuild reads the public profile from Firestore once. Static page workers
 * share that generated snapshot instead of querying it for every page.
 */
export type Position = { title: string; period: string };
export type Experience = { id: string; company: string; positions: Position[] };
export type Certification = { name: string };
type Profile = { experiences: Experience[]; certifications: Certification[] };
const profile = cache((): Profile => JSON.parse(readFileSync(path.join(process.cwd(), "content/profile.generated.json"), "utf8")));

/** Most recent first. */
export const getExperiences = cache(async (): Promise<Experience[]> => profile().experiences);
export const getCertifications = cache(async (): Promise<Certification[]> => profile().certifications);

import { enClient } from "./en.client";
import { enServer } from "./en.server";

// English is the source of the dictionary. Arabic (ar.ts) must have exactly the same keys.
// A text with several forms by count is an object with `one` and `other`.
// It lives in two files so a client component imports only `enClient`: the browser never gets the server texts
export const en = { client: enClient, server: enServer } as const;

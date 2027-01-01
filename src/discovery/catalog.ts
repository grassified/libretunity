import { discover } from "../publishing/discover.ts";

// Both static views and the JSON route consume the same validated projection.
export { discover };
export type DiscoverItem = (typeof discover.items)[number];

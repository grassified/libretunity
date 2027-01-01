import { discover } from "../../publishing/discover.ts";
export const GET = () => Response.json(discover);

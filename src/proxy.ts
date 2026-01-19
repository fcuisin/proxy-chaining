import { chain } from "./utils/chain";
import { withAuth } from "./utils/withAuth";
import { withLogger } from "./utils/withLogger";

export default chain([
  { factory: withLogger }, // All paths
  { factory: withAuth, matcher: "/dashboard{/*path}" }, // Only /dashboard/*
]);

import { chain } from "./utils/proxies/chain";
import { withApiLogger } from "./utils/proxies/withLogger";

export default chain([withApiLogger]);

export const config = {
  matcher: "/",
};

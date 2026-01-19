import {
  NextFetchEvent,
  NextRequest,
  NextResponse,
  type NextProxy,
} from "next/server";
import { ProxyFactory } from "./chain";

export const withAuth: ProxyFactory = (proxy: NextProxy) => {
  return async (request: NextRequest, event: NextFetchEvent) => {
    console.log(`[Auth] Checking auth for ${request.nextUrl.pathname}`);

    if (request.nextUrl.pathname.includes("dashboard")) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return await proxy(request, event);
  };
};

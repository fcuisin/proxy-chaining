import { NextFetchEvent, NextRequest, type NextProxy } from "next/server";
import { ProxyFactory } from "./chain";

export const withLogger: ProxyFactory = (proxy: NextProxy) => {
  return async (request: NextRequest, event: NextFetchEvent) => {
    console.log(`[Logger] ${request.method} ${request.nextUrl.pathname}`);
    return await proxy(request, event);
  };
};

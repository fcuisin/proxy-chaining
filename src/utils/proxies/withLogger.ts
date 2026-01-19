import { NextFetchEvent, NextRequest, type NextProxy } from "next/server";
import { ProxyFactory } from "./chain";

export const withApiLogger: ProxyFactory = (proxy: NextProxy) => {
  return async (request: NextRequest, next: NextFetchEvent) => {
    // Add logic relative to logging here
    return await proxy(request, next);
  };
};

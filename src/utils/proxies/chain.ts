import { NextResponse, type NextProxy } from "next/server";

export type ProxyFactory = (middleware: NextProxy) => NextProxy;

export function chain(fn: ProxyFactory[] = [], index = 0): NextProxy {
  const current = fn[index];
  if (current) {
    const next = chain(fn, index + 1);
    return current(next);
  }
  return () => NextResponse.next();
}

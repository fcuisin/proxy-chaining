import { NextResponse, type NextProxy } from "next/server";
import { match } from "path-to-regexp";

export type ProxyFactory = (middleware: NextProxy) => NextProxy;

export type Matcher = string | RegExp;

export type ProxyConfig = {
  factory: ProxyFactory | ProxyFactory[];
  matcher?: Matcher;
};

function isMatchingPath(
  matcher: Matcher | undefined,
  pathname: string,
): boolean {
  if (!matcher) return true; // No matcher = match all paths

  if (matcher instanceof RegExp) {
    return matcher.test(pathname);
  }
  const matchFn = match(matcher, { decode: decodeURIComponent });
  return matchFn(pathname) !== false;
}

export function chain(fns: ProxyConfig[] = [], index = 0): NextProxy {
  const current = fns[index];

  if (!current) {
    return () => NextResponse.next();
  }

  const next = chain(fns, index + 1);
  const { factory, matcher } = current;
  const factories = Array.isArray(factory) ? factory : [factory];

  // Build a sub-chain for the factories
  const subChain = factories.reduceRight<NextProxy>((acc, f) => f(acc), next);

  return (request, event) => {
    const pathname = request.nextUrl.pathname;
    if (isMatchingPath(matcher, pathname)) {
      return subChain(request, event);
    }
    return next(request, event);
  };
}

# Middleware Chaining POC

A proof of concept for chaining Next.js middlewares with path-based routing support.

## Overview

This project demonstrates a pattern for composing multiple Next.js middlewares using a chain function. Each middleware in the chain can optionally specify a path matcher to control when it runs.

## Features

- **Middleware chaining**: Compose multiple middlewares in sequence
- **Path-based routing**: Apply middlewares only to specific routes using string patterns or RegExp
- **Factory pattern**: Each middleware is a factory that wraps the next middleware in the chain

## API

### `chain(configs: ProxyConfig[])`

Creates a chained middleware from an array of configurations.

```typescript
type ProxyConfig = {
  factory: ProxyFactory | ProxyFactory[];
  matcher?: string | RegExp;
};

type ProxyFactory = (middleware: NextProxy) => NextProxy;
```

- `factory`: A middleware factory (or array of factories) that wraps the next middleware
- `matcher`: Optional path pattern to match. Supports `path-to-regexp` syntax or RegExp

## Example

```typescript
// src/proxy.ts
import { chain } from "./utils/chain";
import { withAuth } from "./utils/withAuth";
import { withLogger } from "./utils/withLogger";

export default chain([
  { factory: withLogger },                              // Runs on all paths
  { factory: withAuth, matcher: "/dashboard{/*path}" }, // Only /dashboard/*
]);
```

### Creating a middleware factory

```typescript
import { NextFetchEvent, NextRequest, type NextProxy } from "next/server";
import { ProxyFactory } from "./chain";

export const withLogger: ProxyFactory = (proxy: NextProxy) => {
  return async (request: NextRequest, event: NextFetchEvent) => {
    console.log(`[Logger] ${request.method} ${request.nextUrl.pathname}`);
    return await proxy(request, event);
  };
};
```

### Chaining multiple factories on the same route

```typescript
export default chain([
  { factory: [withLogger, withAuth], matcher: "/api{/*path}" },
]);
```

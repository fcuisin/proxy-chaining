import { describe, it, expect, vi } from "vitest";
import { NextRequest, NextFetchEvent } from "next/server";
import { chain, ProxyFactory, ProxyConfig } from "./chain";

// Mock NextRequest
function createMockRequest(pathname: string): NextRequest {
  return {
    nextUrl: { pathname },
  } as unknown as NextRequest;
}

// Mock NextFetchEvent
const mockEvent = {} as NextFetchEvent;

describe("chain", () => {
  describe("empty chain", () => {
    it("should return NextResponse.next() when chain is empty", async () => {
      const proxy = chain([]);
      const response = await proxy(createMockRequest("/"), mockEvent);

      expect(response?.headers.get("x-middleware-next")).toBe("1");
    });
  });

  describe("single factory", () => {
    it("should execute factory when no matcher specified", async () => {
      const mockFn = vi.fn();
      const factory: ProxyFactory = (next) => async (req, event) => {
        mockFn();
        return next(req, event);
      };

      const proxy = chain([{ factory }]);
      await proxy(createMockRequest("/any/path"), mockEvent);

      expect(mockFn).toHaveBeenCalledOnce();
    });
  });

  describe("matcher - string (path-to-regexp)", () => {
    it("should execute factory when path matches", async () => {
      const mockFn = vi.fn();
      const factory: ProxyFactory = (next) => async (req, event) => {
        mockFn();
        return next(req, event);
      };

      const proxy = chain([{ factory, matcher: "/api{/*path}" }]);
      await proxy(createMockRequest("/api/users"), mockEvent);

      expect(mockFn).toHaveBeenCalledOnce();
    });

    it("should skip factory when path does not match", async () => {
      const mockFn = vi.fn();
      const factory: ProxyFactory = (next) => async (req, event) => {
        mockFn();
        return next(req, event);
      };

      const proxy = chain([{ factory, matcher: "/api{/*path}" }]);
      await proxy(createMockRequest("/dashboard"), mockEvent);

      expect(mockFn).not.toHaveBeenCalled();
    });
  });

  describe("matcher - RegExp", () => {
    it("should execute factory when regexp matches", async () => {
      const mockFn = vi.fn();
      const factory: ProxyFactory = (next) => async (req, event) => {
        mockFn();
        return next(req, event);
      };

      const proxy = chain([{ factory, matcher: /^\/dashboard/ }]);
      await proxy(createMockRequest("/dashboard/settings"), mockEvent);

      expect(mockFn).toHaveBeenCalledOnce();
    });

    it("should skip factory when regexp does not match", async () => {
      const mockFn = vi.fn();
      const factory: ProxyFactory = (next) => async (req, event) => {
        mockFn();
        return next(req, event);
      };

      const proxy = chain([{ factory, matcher: /^\/dashboard/ }]);
      await proxy(createMockRequest("/api/test"), mockEvent);

      expect(mockFn).not.toHaveBeenCalled();
    });
  });

  describe("multiple factories in array", () => {
    it("should execute all factories in order", async () => {
      const order: number[] = [];
      const factory1: ProxyFactory = (next) => async (req, event) => {
        order.push(1);
        return next(req, event);
      };
      const factory2: ProxyFactory = (next) => async (req, event) => {
        order.push(2);
        return next(req, event);
      };

      const proxy = chain([{ factory: [factory1, factory2] }]);
      await proxy(createMockRequest("/"), mockEvent);

      expect(order).toEqual([1, 2]);
    });
  });

  describe("chained configs", () => {
    it("should execute matching factories in order", async () => {
      const order: number[] = [];
      const factory1: ProxyFactory = (next) => async (req, event) => {
        order.push(1);
        return next(req, event);
      };
      const factory2: ProxyFactory = (next) => async (req, event) => {
        order.push(2);
        return next(req, event);
      };

      const configs: ProxyConfig[] = [
        { factory: factory1 }, // All paths
        { factory: factory2, matcher: "/api{/*path}" }, // Only /api
      ];

      const proxy = chain(configs);
      await proxy(createMockRequest("/api/test"), mockEvent);

      expect(order).toEqual([1, 2]);
    });

    it("should skip non-matching factories", async () => {
      const order: number[] = [];
      const factory1: ProxyFactory = (next) => async (req, event) => {
        order.push(1);
        return next(req, event);
      };
      const factory2: ProxyFactory = (next) => async (req, event) => {
        order.push(2);
        return next(req, event);
      };

      const configs: ProxyConfig[] = [
        { factory: factory1 }, // All paths
        { factory: factory2, matcher: "/api{/*path}" }, // Only /api
      ];

      const proxy = chain(configs);
      await proxy(createMockRequest("/dashboard"), mockEvent);

      expect(order).toEqual([1]); // Only factory1 executed
    });
  });
});

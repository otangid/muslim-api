import { describe, expect, it, mock } from 'bun:test';

mock.module('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: { status?: number; headers?: Headers }) => ({
      body,
      status: init?.status ?? 200,
      headers: init?.headers ?? new Headers(),
    }),
  },
}));

const { badRequest, notFound, success } = await import('./response');

describe('response helpers', () => {
  it('propagates HTTP status codes for 400 and 404 responses', () => {
    const res400 = badRequest('invalid param') as any;
    const res404 = notFound('not found') as any;
    expect(res400.status).toBe(400);
    expect(res404.status).toBe(404);
  });

  it('attaches Cache-Control header on 200 responses outside development', () => {
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const res200 = success({ ok: true }) as any;
      expect(res200.status).toBe(200);
      expect(res200.headers.get('Cache-Control')).toContain('s-maxage=3600');
    } finally {
      process.env.NODE_ENV = prev;
    }
  });
});

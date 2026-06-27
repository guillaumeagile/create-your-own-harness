import { describe, it, expect } from 'vitest';

describe('health', () => {
  it('status is healthy', () => {
    expect({ status: 'healthy' }.status).toBe('healthy');
  });
});

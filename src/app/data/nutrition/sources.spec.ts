import { KNOWLEDGE_BASE_VERSION, SOURCES } from './sources';

describe('nutrition sources registry', () => {
  it('contains at least the six priority sources', () => {
    expect(SOURCES.length).toBeGreaterThanOrEqual(6);
  });

  it('uses unique identifiers', () => {
    const ids = SOURCES.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('links every source through HTTPS', () => {
    for (const source of SOURCES) {
      expect(source.url.startsWith('https://')).toBe(true);
    }
  });

  it('documents scope and use inside the app', () => {
    for (const source of SOURCES) {
      expect(source.scope.length).toBeGreaterThan(20);
      expect(source.useInApp.length).toBeGreaterThan(20);
      expect(source.accessed.length).toBeGreaterThan(0);
    }
  });

  it('exposes a versioned knowledge base', () => {
    expect(KNOWLEDGE_BASE_VERSION).toMatch(/^\d{4}\.\d{2}$/);
  });
});

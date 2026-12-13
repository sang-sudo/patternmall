import { beforeEach, describe, expect, it, vi } from 'vitest';

// vi.mock은 파일 맨 위로 끌어올려지므로 공유 상태도 vi.hoisted로 만든다.
const fake = vi.hoisted(() => ({ apps: [], initCount: 0 }));

vi.mock('firebase/app', () => ({
  initializeApp: () => {
    fake.initCount += 1;
    const app = { name: '[DEFAULT]' };
    fake.apps.push(app);
    return app;
  },
  getApps: () => fake.apps,
  getApp: () => fake.apps[0],
}));
vi.mock('firebase/auth', () => ({ getAuth: () => ({ kind: 'auth' }) }));
vi.mock('firebase/firestore', () => ({ getFirestore: () => ({ kind: 'db' }) }));

const load = async () => (await import('./FirebaseClient.js')).FirebaseClient;

describe('P1 Singleton — FirebaseClient', () => {
  beforeEach(() => {
    fake.apps.length = 0;
    fake.initCount = 0;
    vi.resetModules();
  });

  it('getInstance()를 두 번 호출하면 같은 인스턴스를 돌려준다', async () => {
    const FirebaseClient = await load();
    expect(FirebaseClient.getInstance()).toBe(FirebaseClient.getInstance());
  });

  it('initializeApp은 한 번만 호출되고 app·auth·db를 노출한다', async () => {
    const FirebaseClient = await load();
    const client = FirebaseClient.getInstance();
    FirebaseClient.getInstance();
    expect(fake.initCount).toBe(1);
    expect(client.auth).toEqual({ kind: 'auth' });
    expect(client.db).toEqual({ kind: 'db' });
  });

  it('new FirebaseClient()를 직접 호출하면 예외가 난다', async () => {
    const FirebaseClient = await load();
    expect(() => new FirebaseClient()).toThrow('Use FirebaseClient.getInstance()');
  });

  it('HMR처럼 모듈이 다시 로드돼도 이미 초기화된 앱을 재사용한다', async () => {
    (await load()).getInstance();
    vi.resetModules();
    const reloaded = (await load()).getInstance();
    expect(fake.initCount).toBe(1);
    expect(reloaded.app).toBe(fake.apps[0]);
  });
});

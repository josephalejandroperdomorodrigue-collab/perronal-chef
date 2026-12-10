import { TestBed } from '@angular/core/testing';
import { AuthError, AuthService } from './auth.service';
import { STORAGE_KEYS, StorageService } from '../storage/storage.service';
import { User } from '../models/user.model';

describe('AuthService', () => {
  let auth: AuthService;
  let storage: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
    storage = TestBed.inject(StorageService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('starts without a session', () => {
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.currentUser()).toBeNull();
  });

  it('registers a user, starts a session and hides the password', async () => {
    const user = await auth.register({
      name: '  Ana Pérez  ',
      email: '  ANA@Correo.com ',
      password: 'secreto123',
    });

    expect(user.name).toBe('Ana Pérez');
    expect(user.email).toBe('ana@correo.com');
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.currentUser()?.id).toBe(user.id);

    const stored = storage.read<User[]>(STORAGE_KEYS.users) ?? [];
    expect(stored).toHaveLength(1);
    expect(stored[0].passwordHash).not.toContain('secreto123');
    expect(stored[0].passwordHash).not.toBe('secreto123');
    expect(stored[0].passwordSalt.length).toBeGreaterThan(0);

    const session = storage.read<{ userId: string }>(STORAGE_KEYS.session);
    expect(session?.userId).toBe(user.id);
  });

  it('rejects a duplicated email regardless of case', async () => {
    await auth.register({ name: 'Ana', email: 'ana@correo.com', password: 'secreto123' });

    await expect(
      auth.register({ name: 'Otra', email: 'ANA@correo.com', password: 'secreto123' }),
    ).rejects.toBeInstanceOf(AuthError);
  });

  it('logs in with the correct password and rejects a wrong one', async () => {
    await auth.register({ name: 'Ana', email: 'ana@correo.com', password: 'secreto123' });
    auth.logout();

    await expect(
      auth.login({ email: 'ana@correo.com', password: 'incorrecta' }),
    ).rejects.toBeInstanceOf(AuthError);

    const user = await auth.login({ email: 'ana@correo.com', password: 'secreto123' });
    expect(user.email).toBe('ana@correo.com');
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('clears the session on logout but keeps the account', async () => {
    await auth.register({ name: 'Ana', email: 'ana@correo.com', password: 'secreto123' });

    auth.logout();

    expect(auth.currentUser()).toBeNull();
    expect(storage.read(STORAGE_KEYS.session)).toBeNull();
    expect(storage.read<User[]>(STORAGE_KEYS.users)).toHaveLength(1);
  });

  it('restores an existing session on a new service instance', async () => {
    const user = await auth.register({
      name: 'Ana',
      email: 'ana@correo.com',
      password: 'secreto123',
    });

    auth.currentUser.set(null);
    const restored = TestBed.runInInjectionContext(() => new AuthService());

    expect(restored.currentUser()?.id).toBe(user.id);
    expect(restored.isAuthenticated()).toBe(true);
  });
});

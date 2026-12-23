import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as repository from '../../src/modules/auth.repository';
import * as service from '../../src/services/auth.service';
import { AuthUserRecord } from '../../src/types/auth.types';

vi.mock('../../src/modules/auth.repository', () => ({
  findByEmail: vi.fn(),
  findById: vi.fn(),
}));

const mockedRepository = vi.mocked(repository);


const PASSWORD = 'Admin@12345';

function makeRecord(overrides: Partial<AuthUserRecord> = {}): AuthUserRecord {
  return {
    id: 1,
    full_name: 'System Administrator',
    email: 'admin@university.edu',
    password_hash: '',
    is_active: true,
    roles: [{ id: 1, name: 'admin' }],
    permissions: ['students:read', 'courses:read'],
    ...overrides,
  };
}

describe('Auth Service', () => {
  let passwordHash: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    passwordHash = await bcrypt.hash(PASSWORD, 4);
  });

  it('logs in with valid credentials and omits the password hash', async () => {
    mockedRepository.findByEmail.mockResolvedValueOnce(
      makeRecord({ password_hash: passwordHash }),
    );

    const user = await service.login({
      email: '  Admin@University.edu ',
      password: PASSWORD,
    });

    expect(mockedRepository.findByEmail).toHaveBeenCalledWith('admin@university.edu');
    expect(user).toEqual({
      id: 1,
      full_name: 'System Administrator',
      email: 'admin@university.edu',
      is_active: true,
      roles: [{ id: 1, name: 'admin' }],
      permissions: ['students:read', 'courses:read'],
    });
    expect('password_hash' in user).toBe(false);
  });

  it('rejects a wrong password', async () => {
    mockedRepository.findByEmail.mockResolvedValueOnce(
      makeRecord({ password_hash: passwordHash }),
    );

    await expect(
      service.login({ email: 'admin@university.edu', password: 'WrongPassword' }),
    ).rejects.toMatchObject({ status: 401, message: 'Invalid email or password.' });
  });

  it('rejects an unknown email', async () => {
    mockedRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(
      service.login({ email: 'nobody@university.edu', password: PASSWORD }),
    ).rejects.toMatchObject({ status: 401, message: 'Invalid email or password.' });
  });

  it('rejects an inactive account', async () => {
    mockedRepository.findByEmail.mockResolvedValueOnce(
      makeRecord({ password_hash: passwordHash, is_active: false }),
    );

    await expect(
      service.login({ email: 'admin@university.edu', password: PASSWORD }),
    ).rejects.toMatchObject({ status: 401 });
    expect(mockedRepository.findByEmail).toHaveBeenCalledTimes(1);
  });

  it('validates login input before querying the repository', async () => {
    await expect(service.login(null)).rejects.toMatchObject({ status: 400 });
    await expect(
      service.login({ email: 'not-an-email', password: PASSWORD }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.login({ email: 'admin@university.edu', password: '' }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.login({ email: 'admin@university.edu', password: PASSWORD, role: 'admin' }),
    ).rejects.toMatchObject({ status: 400 });
    expect(mockedRepository.findByEmail).not.toHaveBeenCalled();
  });

  it('hashes and verifies passwords', async () => {
    const hash = await service.hashPassword(PASSWORD);
    expect(hash).not.toBe(PASSWORD);
    await expect(bcrypt.compare(PASSWORD, hash)).resolves.toBe(true);
  });

  it('finds only active users for an existing session', async () => {
    mockedRepository.findById.mockResolvedValueOnce(makeRecord());
    await expect(service.findActiveUser(1)).resolves.toMatchObject({ id: 1 });

    mockedRepository.findById.mockResolvedValueOnce(makeRecord({ is_active: false }));
    await expect(service.findActiveUser(1)).resolves.toBeNull();

    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.findActiveUser(999)).resolves.toBeNull();
  });

  it('getCurrentUser throws 401 when the user is missing or inactive', async () => {
    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.getCurrentUser(999)).rejects.toMatchObject({ status: 401 });

    mockedRepository.findById.mockResolvedValueOnce(makeRecord({ is_active: false }));
    await expect(service.getCurrentUser(1)).rejects.toMatchObject({ status: 401 });

    mockedRepository.findById.mockResolvedValueOnce(makeRecord());
    await expect(service.getCurrentUser(1)).resolves.toMatchObject({ id: 1 });
  });
});

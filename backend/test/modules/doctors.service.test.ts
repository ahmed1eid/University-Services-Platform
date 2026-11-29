import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/modules/shared/CRUDS', () => ({
  existsById: vi.fn(),
}));

vi.mock('../../src/modules/doctors.repository', () => ({
  findAll: vi.fn(),
  findDetails: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

import { existsById } from '../../src/modules/shared/CRUDS';
import * as repository from '../../src/modules/doctors.repository';
import * as service from '../../src/services/doctors.service';

const mockExistsById = vi.mocked(existsById);

describe('Doctors Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should list doctors', async () => {
    vi.mocked(repository.findAll).mockResolvedValue([]);

    await expect(service.list({})).resolves.toEqual([]);
    expect(repository.findAll).toHaveBeenCalled();
  });

  it('should get a doctor by id', async () => {
    const doctor = { id: 1, full_name: 'Ahmed Ali' };
    vi.mocked(repository.findDetails).mockResolvedValue(doctor as never);

    await expect(service.get(1)).resolves.toEqual(doctor);
  });

  it('should throw 404 when doctor does not exist', async () => {
    vi.mocked(repository.findDetails).mockResolvedValue(null);

    await expect(service.get(99)).rejects.toMatchObject({
      status: 404,
      message: 'Doctor not found.',
    });
  });

  it('should create a doctor with a department', async () => {
    mockExistsById.mockResolvedValue(true);

    const doctor = {
      id: 1,
      full_name: 'Ahmed Ali',
      email: 'ahmed@example.com',
      department_id: 2,
    };

    vi.mocked(repository.create).mockResolvedValue(doctor as never);

    await expect(
      service.create({
        full_name: 'Ahmed Ali',
        email: 'ahmed@example.com',
        department_id: 2,
      }),
    ).resolves.toEqual(doctor);

    expect(repository.create).toHaveBeenCalledWith({
      full_name: 'Ahmed Ali',
      email: 'ahmed@example.com',
      department_id: 2,
    });
  });

  it('should create a doctor without a department', async () => {
    const doctor = {
      id: 1,
      full_name: 'Ahmed Ali',
      email: 'ahmed@example.com',
      department_id: null,
    };

    vi.mocked(repository.create).mockResolvedValue(doctor as never);

    await expect(
      service.create({
        full_name: 'Ahmed Ali',
        email: 'ahmed@example.com',
      }),
    ).resolves.toEqual(doctor);
  });

  it('should reject a non-existing department', async () => {
    mockExistsById.mockResolvedValue(false);

    await expect(
      service.create({
        full_name: 'Ahmed Ali',
        email: 'ahmed@example.com',
        department_id: 99,
      }),
    ).rejects.toMatchObject({
      status: 400,
    });

    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should reject unexpected fields', async () => {
    await expect(
      service.create({
        full_name: 'Ahmed Ali',
        email: 'ahmed@example.com',
        password: '123456',
      }),
    ).rejects.toMatchObject({
      status: 400,
    });
  });

  it('should reject an empty update', async () => {
    await expect(service.update(1, {})).rejects.toMatchObject({
      status: 400,
    });
  });

  it('should reject an invalid department during update', async () => {
    mockExistsById.mockResolvedValue(false);

    await expect(
      service.update(1, { department_id: 99 }),
    ).rejects.toMatchObject({
      status: 400,
    });

    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should update a doctor successfully', async () => {
    const doctor = { id: 1, full_name: 'Updated Name' };

    vi.mocked(repository.update).mockResolvedValue(doctor as never);

    await expect(
      service.update(1, { full_name: 'Updated Name' }),
    ).resolves.toEqual(doctor);
  });

  it('should throw 404 when updating a missing doctor', async () => {
    vi.mocked(repository.update).mockResolvedValue(null);

    await expect(
      service.update(99, { full_name: 'Updated Name' }),
    ).rejects.toMatchObject({
      status: 404,
      message: 'Doctor not found.',
    });
  });

  it('should throw 404 when removing a missing doctor', async () => {
    vi.mocked(repository.remove).mockResolvedValue(false);

    await expect(service.remove(99)).rejects.toMatchObject({
      status: 404,
      message: 'Doctor not found.',
    });
  });

  it('should remove an existing doctor', async () => {
    vi.mocked(repository.remove).mockResolvedValue(true);

    await expect(service.remove(1)).resolves.toBeUndefined();
  });
});
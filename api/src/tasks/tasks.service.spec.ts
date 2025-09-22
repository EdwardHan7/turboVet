import { TasksService } from './tasks.service';

describe('TasksService', () => {
  const findMany = jest.fn();
  const findFirst = jest.fn();
  const create = jest.fn();
  const update = jest.fn();
  const del = jest.fn();

  const prisma = {
    task: { findMany, findFirst, create, update, delete: del },
  } as any;

  beforeEach(() => {
    findMany.mockReset();
    findFirst.mockReset();
    create.mockReset();
    update.mockReset();
    del.mockReset();
  });

  it('lists tasks scoped by orgId', async () => {
    const svc = new TasksService(prisma);
    findMany.mockResolvedValueOnce([{ id: 't1', orgId: 'org_demo' }]);
    const res = await svc.list({ orgId: 'org_demo' });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ orgId: 'org_demo' }) })
    );
    expect(res).toEqual([{ id: 't1', orgId: 'org_demo' }]);
  });
});



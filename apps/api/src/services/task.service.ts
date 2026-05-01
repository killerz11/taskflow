import { prisma } from "@taskflow/db";
import { Prisma } from "@taskflow/db";
import { NotFoundError, ForbiddenError } from "../utils/errors";
import type { CreateTaskInput, UpdateTaskInput, TaskQuery } from "@taskflow/types";

export const TaskService = {
  async getAll(userId: string, role: string, query: TaskQuery) {
    const { page, limit, status, priority, search } = query;
    const skip = (page - 1) * limit;

    // Admins see all tasks; users see only their own
    const where: Prisma.TaskWhereInput = {
      ...(role !== "ADMIN" && { userId }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getById(taskId: string, userId: string, role: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!task) throw new NotFoundError("Task");

    // Users can only view their own tasks
    if (role !== "ADMIN" && task.userId !== userId) {
      throw new ForbiddenError();
    }

    return task;
  },

  async create(userId: string, input: CreateTaskInput) {
    return prisma.task.create({
      data: {
        ...input,
        userId,
      },
    });
  },

  async update(taskId: string, userId: string, role: string, input: UpdateTaskInput) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) throw new NotFoundError("Task");
    if (role !== "ADMIN" && task.userId !== userId) throw new ForbiddenError();

    return prisma.task.update({
      where: { id: taskId },
      data: input,
    });
  },

  async delete(taskId: string, userId: string, role: string) {
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) throw new NotFoundError("Task");
    if (role !== "ADMIN" && task.userId !== userId) throw new ForbiddenError();

    await prisma.task.delete({ where: { id: taskId } });
  },
};
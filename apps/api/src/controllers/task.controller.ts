import { Request, Response, NextFunction } from "express";
import { TaskService } from "../services/task.service";
import { sendSuccess } from "../utils/response";

export const TaskController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { tasks, meta } = await TaskService.getAll(
        req.user!.sub,
        req.user!.role,
        req.query as any
      );
      sendSuccess(res, "Tasks fetched", tasks, 200, meta);
    } catch (err) {
      next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.getById(
        String(req.params.id),
        req.user!.sub,
        req.user!.role
      );
      sendSuccess(res, "Task fetched", task);
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.create(req.user!.sub, req.body);
      sendSuccess(res, "Task created", task, 201);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.update(
        String(req.params.id),
        req.user!.sub,
        req.user!.role,
        req.body
      );
      sendSuccess(res, "Task updated", task);
    } catch (err) {
      next(err);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await TaskService.delete(String(req.params.id), req.user!.sub, req.user!.role);
      sendSuccess(res, "Task deleted");
    } catch (err) {
      next(err);
    }
  },
};
import { Request, Response, NextFunction } from "express";
import { AdminService } from "../services/admin.service";
import { sendSuccess } from "../utils/response";

export const AdminController = {
  async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const { users, meta } = await AdminService.getAllUsers(page, limit);
      sendSuccess(res, "Users fetched", users, 200, meta);
    } catch (err) {
      next(err);
    }
  },

  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AdminService.getUserById(String(req.params.id));
      sendSuccess(res, "User fetched", user);
    } catch (err) {
      next(err);
    }
  },

  async updateRole(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AdminService.updateRole(String(req.params.id), req.body.role);
      sendSuccess(res, "Role updated", user);
    } catch (err) {
      next(err);
    }
  },

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      await AdminService.deleteUser(String(req.params.id), req.user!.sub);
      sendSuccess(res, "User deleted");
    } catch (err) {
      next(err);
    }
  },
};
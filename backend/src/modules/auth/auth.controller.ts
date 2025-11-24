import { Request, Response, NextFunction } from 'express';
import * as AuthService from './auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await AuthService.register(req.body);
    return res.status(201).json(result);
  } catch (err) {
    if (err instanceof AuthService.AuthError) {
      return res.status(err.status).json({ error: err.code });
    }
    return next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await AuthService.login(req.body);
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof AuthService.AuthError) {
      return res.status(err.status).json({ error: err.code });
    }
    return next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await AuthService.refresh(req.body);
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof AuthService.AuthError) {
      return res.status(err.status).json({ error: err.code });
    }
    return next(err);
  }
}

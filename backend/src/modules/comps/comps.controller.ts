import { Request, Response, NextFunction } from 'express';
import * as CompsService from './comps.service';

export async function generate(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await CompsService.generateComps(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function save(req: Request, res: Response, next: NextFunction) {
  try {
    await CompsService.saveComps(req.body);
    return res.status(201).json({ status: 'ok' });
  } catch (err) {
    return next(err);
  }
}

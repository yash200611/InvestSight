import { Request, Response, NextFunction } from 'express';
import * as AiService from './ai.service';

export async function strategicAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await AiService.runStrategicAnalysis(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

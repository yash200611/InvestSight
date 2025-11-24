import { Request, Response, NextFunction } from 'express';
import { computeImpliedValuation } from './valuation.service';

export async function implied(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await computeImpliedValuation(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

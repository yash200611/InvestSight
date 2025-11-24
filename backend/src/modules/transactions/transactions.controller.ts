import { Request, Response, NextFunction } from 'express';
import * as TransactionsService from './transactions.service';

export async function search(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await TransactionsService.searchTransactions(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

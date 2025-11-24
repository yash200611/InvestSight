import { Request, Response, NextFunction } from 'express';
import * as DealsService from './deals.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await DealsService.listDeals();
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const deal = await DealsService.createDeal(req.body);
    return res.status(201).json(deal);
  } catch (err) {
    return next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const deal = await DealsService.updateDeal(id, req.body);
    if (!deal) {
      return res.status(404).json({ error: 'deal_not_found' });
    }
    return res.status(200).json(deal);
  } catch (err) {
    return next(err);
  }
}

export async function addNote(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const note = await DealsService.addNote(id, req.body);
    if (!note) {
      return res.status(404).json({ error: 'deal_not_found' });
    }
    return res.status(201).json(note);
  } catch (err) {
    return next(err);
  }
}

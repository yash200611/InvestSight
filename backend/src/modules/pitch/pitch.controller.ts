import { Request, Response, NextFunction } from 'express';
import * as PitchService from './pitch.service';

export async function generate(req: Request, res: Response, next: NextFunction) {
  try {
    const deck = await PitchService.generatePitch(req.body);
    return res.status(200).json(deck);
  } catch (err) {
    return next(err);
  }
}

export async function exportPitch(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await PitchService.exportPitch(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

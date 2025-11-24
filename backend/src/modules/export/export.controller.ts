import { Request, Response, NextFunction } from 'express';
import * as ExportService from './export.service';

export async function excel(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await ExportService.generateExcel(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function pdf(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await ExportService.generatePdf(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

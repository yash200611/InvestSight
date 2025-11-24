import { Request, Response, NextFunction } from 'express';
import * as CompanyService from './company.service';

export async function search(req: Request, res: Response, next: NextFunction) {
  try {
    const q = (req.query.q as string) || '';
    const results = await CompanyService.searchCompanies(q);
    return res.json(results);
  } catch (err) {
    return next(err);
  }
}

export async function getByTicker(req: Request, res: Response, next: NextFunction) {
  try {
    const { ticker } = req.params;
    const company = await CompanyService.getCompanyByTicker(ticker);
    if (!company) {
      return res.status(404).json({ error: 'company_not_found' });
    }
    return res.json(company);
  } catch (err) {
    return next(err);
  }
}

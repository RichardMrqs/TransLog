import { generateReport } from "../services/reportService.js";

export const getReport = async (req, res) => {
  const filters = req.query;
  const result = await generateReport(filters);

  res.json(result);
};

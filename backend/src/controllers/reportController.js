import { getReportSummaryModel } from "../models/reportModel.js";

export const getReportSummary = async (req, res) => {
  try {
    const report = await getReportSummaryModel();

    res.status(200).json({
      message: "Report fetched successfully",
      report,
    });

  } catch (error) {
    console.error("Report Error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};
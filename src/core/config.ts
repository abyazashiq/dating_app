import "server-only";
import { AppError } from "./errors";

export function assertEvaluationConfig() {
  if (process.env.APP_MODE !== "evaluation" || process.env.PAYMENT_MODE !== "demo" ||
      process.env.ALLOW_REAL_PAYMENTS !== "false" || process.env.ALLOW_LIVE_SIGNUPS !== "false") {
    throw new AppError("DEMO_ONLY", "Evaluation-only safety configuration is required.", 503);
  }
}

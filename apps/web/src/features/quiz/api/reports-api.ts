import { reportCreatedSchema, type CreateReportInput, type ReportCreated } from '@pq/shared';
import { postJson } from '../../../shared/api/http';

/** "Report a mistake": sends the player's report about one question. */
export async function sendReport(report: CreateReportInput): Promise<ReportCreated> {
  return reportCreatedSchema.parse(await postJson('/api/reports', report));
}

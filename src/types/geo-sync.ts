export interface GeoSyncRun {
  id: string;
  finishedAt: string;
  trigger: "cli" | "http";
  outcome: "ok" | "source_error" | "write_error";
  matched: number;
  excluded: number;
  changed: number;
}

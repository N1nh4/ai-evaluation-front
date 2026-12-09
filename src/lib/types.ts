export type Role = "ADMIN" | "USER";

export interface UserRead {
  id: string;
  unit_id: string;
  organization_id: string;
  name: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface OrganizationRead {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface UnitRead {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface ApplicationRead {
  id: string;
  unit_id: string;
  name: string;
  description: string | null;
  base_url: string;
  created_at: string;
}

export interface ApplicationDetailRead extends ApplicationRead {
  configs: Record<string, unknown> | null;
  updated_at: string;
}

export interface AiModelRead {
  id: string;
  code_name: string;
  active: boolean;
  created_at: string;
}

export type ValueKind = "number" | "boolean";

export interface MetricRead {
  id: string;
  name: string;
  criteria: string;
  evaluation_steps: string | null;
  threshold: number;
  extraction_query: string;
  value_kind: ValueKind | null;
  expected_boolean: boolean | null;
  created_at: string;
}

export interface CollectionRead {
  id: string;
  application_id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface MetricRef {
  id: string;
  name: string;
}

export interface TestCaseRead {
  id: string;
  collection_id: string;
  name: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface TestCaseDetailRead extends TestCaseRead {
  metrics: MetricRef[];
}

export type TestRunStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export interface TestRunRead {
  id: string;
  test_collection_id: string | null;
  test_case_id: string | null;
  status: TestRunStatus;
  progress: number;
  error_message: string | null;
  created_at: string;
}

export interface TestResultRead {
  id: string;
  test_run_id: string;
  test_case_id: string;
  metric_id: string | null;
  model_id: string | null;
  result: Record<string, unknown>;
  created_at: string;
  test_case_name: string | null;
  metric_name: string | null;
  model_name: string | null;
  score: number | null;
  reason: string | null;
  threshold: number | null;
  passed: boolean | null;
  mode: string | null;
  error: string | null;
  actual_output: string | null;
  expected_output: string | null;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface HealthStatus {
  status: "ok" | "degraded";
}

export interface StoredFileRead {
  id: string;
  test_case_id: string;
  original_name: string;
  storage_key: string;
  content_type: string;
  size_bytes: number;
  sha256: string;
  created_at: string;
}

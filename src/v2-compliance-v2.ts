export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PipelineCheckPayload {
  pipelineId?: string;
  operatingPressureMpa?: number;
  designPressureMpa?: number;
  measuredWallThicknessMm?: number;
  minRequiredWallThicknessMm?: number;
  lastInspectionDate?: string;
  maxInspectionIntervalDays?: number;
  cathodicProtectionNormal?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-pipeline-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const PIPELINE_CHECK_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PLC-001',
    title: '运行压力与最小壁厚安全裕度校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-15',
  },
  {
    ruleId: 'PLC-002',
    title: '定期检验周期与阴极保护状态校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePipelineCheck(
  payload: PipelineCheckPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (
    payload.operatingPressureMpa !== undefined &&
    payload.designPressureMpa !== undefined &&
    payload.operatingPressureMpa > payload.designPressureMpa
  ) {
    findings.push({
      ruleId: 'PLC-001',
      title: '运行压力与最小壁厚安全裕度校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'operatingPressureMpa',
      message: `运行压力 ${payload.operatingPressureMpa} MPa 超过设计压力 ${payload.designPressureMpa} MPa。`,
    });
  }

  if (
    payload.measuredWallThicknessMm !== undefined &&
    payload.minRequiredWallThicknessMm !== undefined &&
    payload.measuredWallThicknessMm < payload.minRequiredWallThicknessMm
  ) {
    findings.push({
      ruleId: 'PLC-001',
      title: '运行压力与最小壁厚安全裕度校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'measuredWallThicknessMm',
      message: `实测壁厚 ${payload.measuredWallThicknessMm} mm 低于最小允许壁厚 ${payload.minRequiredWallThicknessMm} mm。`,
    });
  }

  if (payload.lastInspectionDate && payload.maxInspectionIntervalDays !== undefined) {
    const lastMs = Date.parse(payload.lastInspectionDate);
    if (!Number.isNaN(lastMs)) {
      const elapsedDays = Math.floor((now.getTime() - lastMs) / 86_400_000);
      if (elapsedDays > payload.maxInspectionIntervalDays) {
        findings.push({
          ruleId: 'PLC-002',
          title: '定期检验周期与阴极保护状态校验',
          severity: 'error',
          source: 'deterministic_rule',
          field: 'lastInspectionDate',
          message: `距上次定检已过 ${elapsedDays} 天，超过最大周期 ${payload.maxInspectionIntervalDays} 天。`,
        });
      }
    }
  }

  if (payload.cathodicProtectionNormal === false) {
    findings.push({
      ruleId: 'PLC-002',
      title: '定期检验周期与阴极保护状态校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'cathodicProtectionNormal',
      message: '阴极保护电位异常，需安排防腐专项复测。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-pipeline-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(PIPELINE_CHECK_RULES, now),
    findings,
    disclaimer: '本结果仅为压力管道安全预检参考，不替代特种设备法定检验机构出具的定检报告。',
  };
}

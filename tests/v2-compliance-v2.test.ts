import { describe, it, expect } from 'vitest';
import {
  evaluatePipelineCheck,
  checkRuleFreshness,
  PIPELINE_CHECK_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-pipeline-check v2 compliance module', () => {
  it('passes safe pipeline metrics within design limits', () => {
    const res = evaluatePipelineCheck(
      {
        pipelineId: 'PL-EAST-01',
        operatingPressureMpa: 3.2,
        designPressureMpa: 4.0,
        measuredWallThicknessMm: 10.5,
        minRequiredWallThicknessMm: 8.0,
        lastInspectionDate: '2026-06-01',
        maxInspectionIntervalDays: 365,
        cathodicProtectionNormal: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags overpressure, thinned wall, and overdue inspection', () => {
    const res = evaluatePipelineCheck(
      {
        pipelineId: 'PL-WEST-09',
        operatingPressureMpa: 4.5,
        designPressureMpa: 4.0,
        measuredWallThicknessMm: 7.2,
        minRequiredWallThicknessMm: 8.0,
        lastInspectionDate: '2025-01-01',
        maxInspectionIntervalDays: 365,
        cathodicProtectionNormal: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(3);
    expect(res.findings.some((f) => f.field === 'cathodicProtectionNormal')).toBe(true);
  });

  it('warns when high-volatility rules exceed 90 days', () => {
    const warnings = checkRuleFreshness(PIPELINE_CHECK_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});

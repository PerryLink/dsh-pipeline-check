import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const pack = readFileSync(new URL('../rules/pipeline-check.yaml', import.meta.url), 'utf8')
const ruleset = loadRuleset(pack)
const material = {
  project: 'P',
  projectNo: 'N',
  rows: [
    { 环节: '立项', 文件名称: '批复', 编号: 'DOC-1' },
    { 环节: '招标', 文件名称: '公告', 编号: 'DOC-1' },
  ],
}

describe('ambiguous 编号 alias', () => {
  it('maps 编号 to the document number only, not to stageNo', () => {
    const table = parseMaterial(JSON.stringify(material), 'inline')
    expect(table.rows[0]?.fields.docNo).toBe('DOC-1')
    expect(table.rows[0]?.fields.stageNo).toBeUndefined()
  })
  it('does not report stageNo duplicates when only 编号 is present', () => {
    const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, {
      plugin: 'dsh-pipeline-check',
      checkedAt: '2026-12-14T00:00:00.000Z',
      disabledRules: [],
      onlyRules: ['PC-005', 'PC-008'],
    })
    expect(report.issues.filter((issue) => issue.ruleId === 'PC-005')).toHaveLength(1)
    expect(report.issues.filter((issue) => issue.ruleId === 'PC-008')).toHaveLength(0)
  })
})

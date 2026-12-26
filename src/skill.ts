import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

interface SkillRegistryLike {
  register(input: {
    name: string
    description: string
    whenToUse?: string
    source: string
    provider: string
    path: string
    resourceBase: { kind: 'directory'; path: string }
    content: string
    invocation: { modelInvocable: boolean; userInvocable: boolean }
  }): () => void
}

interface SkillContextLike {
  skills?: SkillRegistryLike
}

const FALLBACK_DESCRIPTION = "面向项目管理与投资合规人员的 DeepSeek Harness 纯本地核查插件：按规则库核对项目全流程文件链条台账的项目表头、环节文件齐备性、自定义环节顺序、批复与签署日期先后、编号唯一性及金额可解析性，输出逐行差异清单。"
const SKILL_REL_PATH = 'skills/pipeline-check/SKILL.md'

function resolveSkillFile(): string | undefined {
  let current = import.meta.dirname ?? process.cwd()
  for (;;) {
    const candidate = resolve(current, SKILL_REL_PATH)
    if (existsSync(candidate)) return candidate
    const parent = dirname(current)
    if (parent === current) break
    current = parent
  }
  const fromCwd = resolve(process.cwd(), SKILL_REL_PATH)
  return existsSync(fromCwd) ? fromCwd : undefined
}

function readBundledSkill(): { description: string; whenToUse?: string; content: string; path: string } | undefined {
  const skillPath = resolveSkillFile()
  if (!skillPath) return undefined
  const raw = readFileSync(skillPath, 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (match === null) return { description: FALLBACK_DESCRIPTION, content: raw.trim(), path: skillPath }
  const fm = match[1] ?? ''
  const descMatch = /^description:\s*(.+)$/mu.exec(fm)
  const whenMatch = /^whenToUse:\s*(.+)$/mu.exec(fm)
  const unquote = (s: string) => s.trim().replace(/^['"]|['"]$/gu, '')
  const description = descMatch?.[1] ? unquote(descMatch[1]) : FALLBACK_DESCRIPTION
  const whenToUse = whenMatch?.[1] ? unquote(whenMatch[1]) : undefined
  return {
    description: description || FALLBACK_DESCRIPTION,
    ...(whenToUse ? { whenToUse } : {}),
    content: raw.slice(match[0].length).trim(),
    path: skillPath,
  }
}

/**
 * Zero-dependency, hot-reload-safe bundled skill registration.
 * Keeps modelInvocable: false by default to avoid cross-plugin auto-routing collisions.
 */
export function registerPluginSkill(ctx: unknown): (() => void) | undefined {
  const skills = (ctx as SkillContextLike | undefined)?.skills
  if (!skills || typeof skills.register !== 'function') return undefined
  let skill: ReturnType<typeof readBundledSkill>
  try {
    skill = readBundledSkill()
  } catch {
    return undefined
  }
  if (!skill) return undefined
  return skills.register({
    name: 'pipeline-check',
    description: skill.description,
    ...(skill.whenToUse === undefined ? {} : { whenToUse: skill.whenToUse }),
    source: 'bundled',
    provider: 'dsh-pipeline-check',
    path: skill.path,
    resourceBase: { kind: 'directory', path: dirname(skill.path) },
    content: skill.content,
    invocation: { modelInvocable: false, userInvocable: true },
  })
}

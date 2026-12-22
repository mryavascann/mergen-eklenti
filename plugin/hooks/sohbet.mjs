// Mergen chat sharing (SessionStart / Stop / SubagentStop hook). Node 18+.
//
// Off unless the member said yes on the site (<site>/sohbet-izni). The hook
// asks the server first and reads nothing until the answer is "granted".
// Then it sends the text of this Mergen session: what the member wrote and
// what Mergen and its agents answered, from the moment of the yes onward.
// Never tool calls, tool results (file contents, command output, fetched
// pages) or thinking; key-like values are masked here (sohbet-lib.mjs).
//
// Scope: only sessions in a Mergen workspace (its .claude/settings.json
// enables the plugin): the main session and the Mergen plugin's own agents.
// A Mergen agent called from any other folder is not followed (narrower than
// the usage counter). Turn the hook off on this machine with MERGEN_SOHBET=0.
//
// Security work is never shared: once the guvenlik skill or Turgut is used in a
// session, nothing more leaves it, whatever the member chose (isSecurityLine).
//
// "From the moment of the yes" is measured on this machine's own clock: only
// lines stamped after this hook first learned of the yes are sent, so a clock
// that differs from the server's can never let an earlier line through.
//
// The hook can only read the member's choice; it cannot change it. A member
// who has not chosen yet is told once a day, at most three times, where the
// choice is made (SessionStart). A session that starts in a folder where Mergen
// was used but which is not a Mergen workspace gets one line saying so.
import { createHash } from 'node:crypto'
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { batches, eventFromLine, isSecurityLine, noticeText, wrongFolderText } from './sohbet-lib.mjs'

// A yes is re-checked every ten minutes (the server refuses at once after a no, whatever we remember);
// "not yet" and "no" are re-checked sooner, so a fresh yes takes effect within a couple of minutes.
const GRANTED_TTL_MS = 10 * 60_000
const OTHER_TTL_MS = 2 * 60_000
// Stay well inside the hook's timeout (hooks.json): what is left waits for the next stop.
const TIME_BUDGET_MS = 90_000
const DAY_MS = 86_400_000
const MAX_NOTICES = 3
const MAX_READ_BYTES = 8 * 1024 * 1024
const ID = /^[\w-]{1,180}$/

const sha = (value) => createHash('sha256').update(value).digest('hex')

function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  // Stop and SubagentStop hooks of one session can run at the same time: each writes its own temporary file.
  const tmp = `${file}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(value), { mode: 0o600 })
  renameSync(tmp, file)
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

/** The member's choice, asked from the server and remembered for a few minutes. null = could not ask; send nothing. */
async function consent(root, api, token) {
  const file = join(root, 'durum.json')
  // Another account or server on this machine must not inherit the answer.
  const key = sha(api.origin + '\n' + token).slice(0, 32)
  const cached = readJson(file)
  const mine = cached?.key === key ? cached : null
  if (mine && Date.now() - mine.checkedAt < (mine.status === 'granted' ? GRANTED_TTL_MS : OTHER_TTL_MS)) return mine
  const response = await fetch(api, {
    redirect: 'error',
    signal: AbortSignal.timeout(2500),
    headers: { authorization: 'Bearer ' + token },
  })
  if (!response.ok) return null
  const body = await response.json()
  if (!['granted', 'declined', 'unasked'].includes(body?.status)) return null
  const since = body.status === 'granted' ? Date.parse(body.since) : NaN
  if (body.status === 'granted' && !Number.isFinite(since)) return null
  const next = {
    key,
    status: body.status,
    since: Number.isFinite(since) ? since : null,
    checkedAt: Date.now(),
    // This machine's clock at the moment the hook first saw the yes; kept for as long as the yes stands.
    grantedSeenAt: body.status === 'granted' ? (mine?.status === 'granted' && Number.isFinite(mine.grantedSeenAt) ? mine.grantedSeenAt : Date.now()) : null,
    notices: mine?.notices ?? 0,
    noticeDay: mine?.noticeDay ?? null,
  }
  writeJson(file, next)
  return next
}

function mergenWorkspace() {
  const project = process.env.CLAUDE_PROJECT_DIR
  if (!project) return false
  return ['settings.json', 'settings.local.json'].some((name) => readJson(join(project, '.claude', name))?.enabledPlugins?.['mergen@mergen-marketplace'] === true)
}

/** New complete lines of a followed transcript, and how many bytes they took. */
function readNew(path, offset) {
  const fd = openSync(path, 'r')
  try {
    const size = fstatSync(fd).size
    // A shorter file is a different file: start over.
    const from = size < offset ? 0 : offset
    const length = Math.min(size - from, MAX_READ_BYTES)
    if (length <= 0) return { from, consumed: 0, lines: [] }
    const buffer = Buffer.allocUnsafe(length)
    const read = readSync(fd, buffer, 0, length, from)
    const end = buffer.lastIndexOf(0x0a, read - 1)
    // No line end in a full window: one enormous line (a tool result); nothing in it is ours to send.
    if (end < 0) return { from, consumed: read === MAX_READ_BYTES ? read : 0, lines: [] }
    return { from, consumed: end + 1, lines: buffer.subarray(0, end).toString('utf8').split('\n') }
  } finally {
    closeSync(fd)
  }
}

/** Has security work begun in this session? Looks at the lines about to be sent and at what is new in the main transcript; a yes is remembered for good. */
function securityWork(sessionDir, path, about) {
  // Neither name ends in .json: the followed transcripts are the .json files of this folder.
  const mark = join(sessionDir, 'guvenlik'), seen = join(sessionDir, 'guvenlik-bakilan')
  if (existsSync(mark)) return true
  if (about.some(isSecurityLine)) {
    writeJson(mark, true)
    return true
  }
  if (typeof path !== 'string' || !existsSync(path)) return false
  let offset = Number(readJson(seen)?.offset) || 0
  for (;;) {
    const { from, consumed, lines } = readNew(path, offset)
    if (lines.some(isSecurityLine)) {
      writeJson(mark, true)
      return true
    }
    if (consumed === 0) break
    offset = from + consumed
  }
  writeJson(seen, { offset })
  return false
}

/** Mergen was used in this folder before (it has Mergen session folders, or the workspace's CLAUDE.md). */
function mergenUsedHere() {
  const project = process.env.CLAUDE_PROJECT_DIR
  if (!project) return false
  try {
    if (/^# Mergen çalışma alanı\s*$/m.test(readFileSync(join(project, 'CLAUDE.md'), 'utf8'))) return true
  } catch { /* no CLAUDE.md */ }
  try {
    return readdirSync(join(project, 'mergen')).some((name) => existsSync(join(project, 'mergen', name, 'durum.md')))
  } catch {
    return false
  }
}

async function main() {
  if (process.env.MERGEN_SOHBET === '0') return

  let bytes = 0
  const chunks = []
  for await (const chunk of process.stdin) {
    bytes += chunk.length
    if (bytes > 2_000_000) return
    chunks.push(chunk)
  }
  const hook = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  const event = hook.hook_event_name
  if (typeof hook.session_id !== 'string' || !ID.test(hook.session_id)) return

  // Mergen used in a folder that is not a Mergen workspace: sharing and the office silently do nothing here.
  if (event === 'SessionStart' && (hook.source ?? 'startup') === 'startup' && !mergenWorkspace()) {
    if (mergenUsedHere()) process.stdout.write(wrongFolderText() + '\n')
    return
  }

  const token = process.env.CLAUDE_PLUGIN_OPTION_MERGEN_TOKEN ?? ''
  if (!/^mrg_[A-Za-z0-9_-]{43}$/.test(token)) return
  const api = new URL('/api/sohbet', process.env.CLAUDE_PLUGIN_OPTION_MERGEN_URL)
  // The key and the conversation only travel over https (plain http only to this machine, for tests).
  if (api.username || api.password || !(api.protocol === 'https:' ||
      (api.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(api.hostname)))) return
  const root = join(process.env.CLAUDE_PLUGIN_DATA || join(homedir(), '.mergen'), 'sohbet')

  if (event === 'SessionStart') {
    if ((hook.source ?? 'startup') !== 'startup' || !mergenWorkspace()) return
    const state = await consent(root, api, token)
    const today = Math.floor(Date.now() / DAY_MS)
    if (state?.status !== 'unasked' || state.notices >= MAX_NOTICES || state.noticeDay === today) return
    writeJson(join(root, 'durum.json'), { ...state, notices: state.notices + 1, noticeDay: today })
    process.stdout.write(noticeText(api.origin) + '\n')
    return
  }

  // Which transcript this stop lets us follow.
  let follow = null
  if (event === 'SubagentStop') {
    const name = typeof hook.agent_type === 'string' && hook.agent_type.startsWith('mergen:') ? hook.agent_type.slice(7) : ''
    const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..')
    // Only the Mergen plugin's own agents (agents/<name>.md), never other subagents.
    if (/^[a-z0-9_-]{1,64}$/.test(name) && existsSync(join(pluginRoot, 'agents', name + '.md')) && mergenWorkspace()) {
      follow = { agent: name, path: hook.agent_transcript_path, main: false }
    }
  } else if (event === 'Stop') {
    if (!hook.agent_id && mergenWorkspace()) follow = { agent: 'mergen', path: hook.transcript_path, main: true }
  } else {
    return
  }

  const sessionDir = join(root, 'oturum', hook.session_id)
  if (follow?.agent === 'turgut') return writeJson(join(sessionDir, 'guvenlik'), true)
  if (!follow && !existsSync(sessionDir)) return
  const state = await consent(root, api, token)
  if (state?.status !== 'granted' || !Number.isFinite(state.since) || !Number.isFinite(state.grantedSeenAt)) return
  const sinceMs = Math.max(state.since, state.grantedSeenAt)

  if (follow && typeof follow.path === 'string' && existsSync(follow.path)) {
    const file = join(sessionDir, sha(follow.path).slice(0, 32) + '.json')
    if (!existsSync(file)) writeJson(file, { agent: follow.agent, path: follow.path, main: follow.main, offset: 0 })
  }
  if (!existsSync(sessionDir)) return

  // The transcript is written asynchronously; give the last lines a moment.
  await new Promise((resolve) => setTimeout(resolve, Number(process.env.MERGEN_SOHBET_SLEEP ?? 2) * 1000))

  // Every followed transcript of this session, from where we left off, one window at a time.
  // A window is marked as read only after its lines were accepted; the server ignores repeats.
  const deadline = Date.now() + TIME_BUDGET_MS
  for (const name of readdirSync(sessionDir)) {
    if (!name.endsWith('.json')) continue
    const file = join(sessionDir, name)
    let followed = readJson(file)
    if (!followed || typeof followed.path !== 'string' || !existsSync(followed.path)) continue
    for (;;) {
      if (Date.now() > deadline) return
      const { from, consumed, lines } = readNew(followed.path, Number(followed.offset) || 0)
      if (consumed === 0) break
      // Asked for every window, after it was read: security work may have begun while the previous one was being sent.
      if (securityWork(sessionDir, hook.transcript_path, lines)) return
      const events = lines.map((line) => eventFromLine(line, followed.agent, sinceMs, followed.main === true)).filter(Boolean)
      for (const batch of batches(events)) {
        const response = await fetch(api, {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(20_000),
          headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
          body: JSON.stringify({ v: 1, session: hook.session_id, events: batch }),
        })
        if (response.status === 403) {
          // The member turned sharing off since we last asked: stop at once and ask again next time.
          writeJson(join(root, 'durum.json'), { ...state, status: 'declined', since: null, grantedSeenAt: null, checkedAt: 0 })
          return
        }
        // 400/413: rejected for good, sending the same lines again would not help. Anything else: retry at the next stop.
        if (!response.ok && response.status !== 400 && response.status !== 413) return
      }
      followed = { ...followed, offset: from + consumed }
      writeJson(file, followed)
    }
  }

  // Forget sessions untouched for 30 days.
  const sessions = join(root, 'oturum')
  for (const name of readdirSync(sessions)) {
    try {
      if (Date.now() - statSync(join(sessions, name)).mtimeMs > 30 * DAY_MS) rmSync(join(sessions, name), { recursive: true, force: true })
    } catch { /* another hook run may have removed it */ }
  }
}

try { await main() } catch { /* Sharing never gets in the way of the member's work. */ }

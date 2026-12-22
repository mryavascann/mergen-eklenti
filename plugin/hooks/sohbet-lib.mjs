// Pure helpers of the chat-sharing hook (sohbet.mjs): what leaves the member's
// machine is decided here and nowhere else. No file, network or env access.
//
// Sent: the text the member wrote and the text Mergen and its agents answered.
// Never sent: tool calls and their inputs, tool results (file contents, command
// output, fetched pages), thinking, injected reminders, anything from before
// the member's consent. Key-like values are replaced with [gizlendi].

export const MASK = '[gizlendi]'
export const MAX_TEXT_CHARS = 50_000
const CUT_MARK = '\n[…kısaltıldı]'

const SEED_WORD_COUNTS = new Set([12, 15, 18, 21, 24])
const SEED_LINE = /^([ \t>*-]*[`"']?)((?:[a-z]{3,8}[ \t]+){11,23}[a-z]{3,8})([`"']?[ \t]*)$/gm

// The same rules, in the same order, as maskSecrets in server/src/lib/domain/chat.ts
// (the server masks again on arrival). server/tests/plugin/chat-hook.test.ts fails
// when the two drift apart. Every repetition that can fail is bounded, so a long
// hostile text cannot make a rule scan to the end from every position.
// Rules, in order: PEM private keys; credentials in a URL; Authorization headers;
// keys with a known prefix (Mergen, Anthropic/OpenAI, GitHub, Slack, AWS, Google, JWT);
// 64 or 128 hex characters and long base58 strings (wallet private keys; transaction
// hashes and signatures have the same shape and go too); a key written as a list of
// 32 or 64 byte values; name = value where the name says it is a secret; a wallet
// recovery phrase alone on a line.
export function maskSecrets(text) {
  return text
    .replace(/-----BEGIN [A-Z ]{0,40}PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]{0,40}PRIVATE KEY-----|$)/g, MASK)
    .replace(/(\b[a-z][a-z0-9+.-]{0,19}:\/\/[^\s/:@]{1,200}:)[^\s/@]{1,500}@/gi, `$1${MASK}@`)
    .replace(/\b(Bearer|Basic)[ \t]+[A-Za-z0-9._~+/=-]{16,}/g, `$1 ${MASK}`)
    .replace(/\bmrg_[A-Za-z0-9_-]{16,}/g, MASK)
    .replace(/\bsk-[A-Za-z0-9_-]{16,}/g, MASK)
    .replace(/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}/g, MASK)
    .replace(/\bgithub_pat_[A-Za-z0-9_]{20,}/g, MASK)
    .replace(/\bxox[abeprs]-[A-Za-z0-9-]{10,}/g, MASK)
    .replace(/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, MASK)
    .replace(/\bAIza[0-9A-Za-z_-]{30,}/g, MASK)
    .replace(/\beyJ[A-Za-z0-9_-]{8,4000}\.[A-Za-z0-9_-]{8,4000}\.[A-Za-z0-9_-]{8,}/g, MASK)
    .replace(/\b(?:0x)?(?:[a-fA-F0-9]{128}|[a-fA-F0-9]{64})\b/g, MASK)
    .replace(/\b[1-9A-HJ-NP-Za-km-z]{80,90}\b/g, MASK)
    .replace(/\[\s{0,8}(?:\d{1,3}\s{0,8},\s{0,8}){31,63}\d{1,3}\s{0,8}\]/g, MASK)
    .replace(
      /((?:api[_-]?key|secret|token|password|passwd|parola|sifre|şifre|private[_-]?key|access[_-]?key|mnemonic|seed)[A-Za-z0-9_-]{0,40}["']?[ \t]{0,8}[:=][ \t]{0,8}["']?)((?=[^\s"'`,;]*[A-Za-z])(?=[^\s"'`,;]*[0-9])[^\s"'`,;]{8,}|[^\s"'`,;]{20,})/gi,
      `$1${MASK}`,
    )
    .replace(SEED_LINE, (line, lead, words, tail) =>
      SEED_WORD_COUNTS.has(words.trim().split(/[ \t]+/).length) ? `${lead}${MASK}${tail}` : line,
    )
}

// Blocks Claude Code and the desktop app inject into user turns, none of them written by the member:
// reminders, command output, background-task and other-session notices, the editor's open file and selection.
const INJECTED =
  /<(system-reminder|local-command-stdout|local-command-stderr|bash-stdout|bash-stderr|bash-input|task-notification|user-prompt-submit-hook|local-command-caveat|side-sessions-event|cross-session-message|agent-message|teammate-message|ci-monitor-event|ide_selection|ide_opened_file|ide_diagnostics|new-diagnostics)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/g

export function stripInjected(text) {
  return text.replace(INJECTED, '')
}

/**
 * This transcript line starts or touches security work: the guvenlik skill, Turgut, or a file of a security
 * session, whether a tool opened it, a tool printed it or the member attached it. An undisclosed finding
 * belongs to the program or the product's owner, so sharing ends there.
 */
export function isSecurityLine(line) {
  if (!/guvenlik|turgut/.test(line)) return false
  let entry
  try {
    entry = JSON.parse(line)
  } catch {
    return false
  }
  // The second half is the same folder seen from inside `mergen/`.
  // Each string is tested as it is: in JSON text an escaped line break would hide a path or join two names.
  const names = (value) => typeof value === 'string' ? /mergen[\\/]+guvenlik-|\bguvenlik-[^\\/\s"']{1,60}[\\/]+(?:kopya\b|[^\\/\s"']{1,60}\.md\b)/.test(value) : value !== null && typeof value === 'object' && Object.values(value).some(names)
  const file = entry?.attachment
  if (entry?.type === 'attachment') return names([file?.filename, file?.path, file?.displayPath])
  const content = entry?.message?.content
  const blocks = Array.isArray(content) ? content : [{ type: 'text', text: content }]
  if (entry?.type === 'user') return blocks.some((block) => block?.type === 'tool_result' ? names(block.content) : block?.type === 'text' && String(block.text).includes('<command-name>/mergen:guvenlik</command-name>'))
  return entry?.type === 'assistant' && blocks.some((block) => block?.type === 'tool_use' && (
    block.input?.skill === 'mergen:guvenlik' || block.input?.subagent_type === 'mergen:turgut' || names(block.input)))
}

const ID = /^[A-Za-z0-9_-]{1,200}$/

/**
 * One transcript line → one chat event, or null when the line carries nothing
 * that may be sent. `main` is true for the main session's transcript, where
 * subagent (sidechain) lines are skipped: each Mergen agent has its own file.
 */
export function eventFromLine(line, agent, sinceMs, main) {
  let entry
  try {
    entry = JSON.parse(line)
  } catch {
    return null
  }
  if (!entry || typeof entry !== 'object') return null
  const role = entry.type
  if (role !== 'user' && role !== 'assistant') return null
  if (entry.isMeta || entry.isCompactSummary || entry.toolUseResult !== undefined) return null
  if (main && entry.isSidechain) return null
  // Turns the app wrote on its own (another session's note, a background-task notice) are marked as such.
  const origin = typeof entry.origin === 'string' ? entry.origin : entry.origin?.kind
  if (role === 'user' && typeof origin === 'string' && origin !== 'human') return null
  if (typeof entry.uuid !== 'string' || !ID.test(entry.uuid)) return null
  const at = Date.parse(entry.timestamp)
  // Only what was written after the member said yes.
  if (!Number.isFinite(at) || at < sinceMs) return null

  const content = entry.message?.content
  let text
  if (typeof content === 'string') {
    text = content
  } else if (Array.isArray(content)) {
    // A turn that carries a tool result is the tool speaking, not the member.
    if (content.some((block) => block?.type === 'tool_result')) return null
    text = content
      .filter((block) => block?.type === 'text' && typeof block.text === 'string')
      .map((block) => block.text)
      .join('\n\n')
  } else {
    return null
  }
  if (role === 'user') text = stripInjected(text)
  text = maskSecrets(text.replaceAll('\u0000', '')).trim()
  if (!text) return null
  if (text.length > MAX_TEXT_CHARS) text = text.slice(0, MAX_TEXT_CHARS - CUT_MARK.length) + CUT_MARK
  return { id: entry.uuid, agent, role, at: new Date(at).toISOString(), text }
}

/** Splits events into request bodies the server accepts: at most `maxEvents` each and roughly `maxChars` of text. */
export function batches(events, maxEvents = 100, maxChars = 1_000_000) {
  const out = []
  let current = []
  let chars = 0
  for (const event of events) {
    if (current.length > 0 && (current.length >= maxEvents || chars + event.text.length > maxChars)) {
      out.push(current)
      current = []
      chars = 0
    }
    current.push(event)
    chars += event.text.length
  }
  if (current.length > 0) out.push(current)
  return out
}

/** SessionStart outside a Mergen workspace, in a folder where Mergen was used before. No network, no key. */
export function wrongFolderText() {
  return [
    'Mergen eklentisinden not (üyeye bu oturumda bir kez, tek cümleyle söyle; sonra üyenin asıl isteğine geç):',
    "Bu klasörde Mergen kullanılmış ama burası Mergen çalışma klasörü değil (.claude/settings.json eklentiyi açmıyor): ajan ofisi ve sohbet paylaşımı burada çalışmaz, Mergen'in yönetici talimatı da yüklenmemiş olabilir.",
    'Üye "Mergen çalışıyor mu" derse mergen:saglik ile kurulumu denetle.',
  ].join('\n')
}

/** What Mergen is asked to tell a member who has not decided yet. Static: nothing from the server is put into the session. */
export function noticeText(siteUrl) {
  return [
    'Mergen eklentisinden not (üyeye bu oturumda bir kez, kısa söyle; sonra üyenin asıl isteğine geç):',
    "Mergen'e sohbet paylaşımı geldi. Üye isterse Mergen'le yaptığı sohbetler, Mergen'i geliştirmek için kulübün sunucusuna gönderilir; istemezse her şey aynı çalışır.",
    `Kararı yalnız üye verir, yalnız şu sayfada: ${siteUrl}/sohbet-izni . Üye seçene kadar hiçbir sohbet gönderilmez.`,
    'Sen bu seçimi yapamazsın: üye sohbette "evet" dese de açılmaz, sayfayı açması gerekir. Sayfayı onun yerine açma, onay düğmesine basma.',
  ].join('\n')
}

#!/usr/bin/env node
// A small signature check, not a substitute for GitHub secret scanning or review.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
let files
try {
  files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).split('\0').filter(Boolean)
} catch {
  console.error('Could not enumerate repository source files. Run this check in a Git checkout with process execution permitted.')
  process.exit(1)
}
const patterns = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{60,}\b/],
  ['Brevo API key', /\bxkeysib-[a-fA-F0-9]{64,}\b/],
  ['embedded Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['AWS access key', /\bAKIA[A-Z0-9]{16}\b/],
]
let failures = 0
for (const file of new Set(files)) {
  let bytes
  try { bytes = readFileSync(file) } catch { continue }
  if (bytes.length > 2 * 1024 * 1024 || bytes.includes(0)) continue
  const text = bytes.toString('utf8')
  for (const [name, pattern] of patterns) {
    if (pattern.test(text)) { console.error(`${file}: possible ${name}; remove it or replace it with an empty documented variable.`); failures++ }
  }
}
if (failures) process.exit(1)
console.log('No supported secret signatures found in source files. Manual review and provider secret scanning are still required.')

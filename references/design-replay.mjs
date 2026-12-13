/** Capture design actions and render one direction from its saved actions. */
import { existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const variants = ['1', '2', '3']
const mediaTypes = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
}
const escape = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])

function requireFact(condition, message) {
  if (!condition) throw new Error(message)
}

function readJournal(directory) {
  mkdirSync(directory, { recursive: true })
  return readdirSync(directory)
    .filter(name => /^\d{6,}\.json$/.test(name))
    .sort((a, b) => Number(a.split('.')[0]) - Number(b.split('.')[0]))
    .map(name => JSON.parse(readFileSync(join(directory, name), 'utf8')))
}

function readFrame(path, interactive, event) {
  if (!path) {
    requireFact(!interactive, 'The baseline and final events require a prototype fragment.')
    return undefined
  }
  const extension = extname(path).toLowerCase()
  if (interactive || extension === '.html') {
    requireFact(extension === '.html', 'Use an HTML prototype fragment for the baseline and final.')
    const content = readFileSync(path, 'utf8')
    requireFact(content.trim(), 'The recorded HTML frame is empty.')
    return { type: interactive ? 'prototype' : 'text/html', content }
  }
  const type = mediaTypes[extension]
  requireFact(type, 'Use HTML, PNG, JPEG, WebP, WebM, or MP4 for a historical frame.')
  requireFact(typeof event.alt === 'string' && event.alt.trim(), 'Describe the recorded visual in alt.')
  if (type.startsWith('video/')) {
    requireFact(event.durationMs, 'Set durationMs to at least the length of the recorded clip.')
  }
  const content = readFileSync(path)
  requireFact(content.length, 'The recorded media frame is empty.')
  return { type, content: content.toString('base64') }
}

function validateEvent(event, scope, journal) {
  const { id, title, shortTitle, note, kind, change, outcome, durationMs, restore, references = [] } = event
  requireFact(typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id), 'Use a short event ID with lowercase letters, numbers or hyphens.')
  requireFact([title, note].every(value => typeof value === 'string' && value.trim()), 'Provide the event title and decision note.')
  requireFact([shortTitle, kind, change].every(value => value === undefined || typeof value === 'string'),
    'Write shortTitle, kind and change as text.')
  requireFact(outcome === undefined || ['rejected', 'reverted'].includes(outcome), 'Use rejected or reverted for outcome.')
  requireFact(durationMs === undefined || (Number.isSafeInteger(durationMs) && durationMs > 0 && durationMs <= 1_073_741_823),
    'Use a positive durationMs supported at half speed.')
  requireFact(Array.isArray(references), 'Use an array for references.')
  for (const { title, take, url } of references) {
    requireFact([title, take, url].every(value => typeof value === 'string' && value.trim()), 'Each reference needs title, url and take.')
    requireFact(['http:', 'https:'].includes(new URL(url).protocol), 'Use HTTP(S) links for inspected references.')
  }
  if (journal.length === 0) {
    requireFact(scope === 'all' && id === 'base', 'Record the shared baseline before exploring the variants.')
  } else {
    requireFact((scope === 'all' && id !== 'final') || variants.includes(scope), 'Use all for shared events or a review-board variant number.')
    requireFact(id !== 'base', 'The shared baseline has already been recorded.')
  }
  const latestVariant = journal.findLast(entry => entry.scope !== 'all')
  requireFact(scope === 'all' || !latestVariant || latestVariant.scope === scope || latestVariant.event.id === 'final',
    'Finish recording the current variant before starting another.')
  const visible = journal.filter(entry => entry.scope === 'all' || entry.scope === scope || scope === 'all')
  requireFact(!visible.some(entry => entry.event.id === id && id !== 'final'), 'The event ID already exists in this variant or in the shared record.')
  requireFact(!journal.some(entry => entry.scope === scope && entry.event.id === 'final'), 'This variant already has a final event.')
  requireFact(!variants.every(variant => journal.some(entry => entry.scope === variant && entry.event.id === 'final')),
    'This round is complete. Record further exploration in a new round.')
  requireFact((outcome === 'reverted') === (restore !== undefined), 'Record an undo with outcome reverted and a restore target.')
  requireFact(!outcome || !['base', 'final'].includes(id), 'Record an outcome on an exploration event.')
  if (restore !== undefined) {
    requireFact(variants.includes(scope) && id !== 'final' && visible.some(({ event, frame }) => frame && event.id === restore),
      'Restore must reference a captured frame earlier in this variant or the shared baseline.')
  }
}

function record(directory, scope, metadataPath, framePath, beforePath) {
  requireFact(metadataPath, 'Pass the event JSON file to record.')
  const journal = readJournal(directory)
  const event = JSON.parse(readFileSync(metadataPath, 'utf8'))
  validateEvent(event, scope, journal)
  const interactive = event.id === 'base' || event.id === 'final'
  requireFact(!framePath || (!event.restore && (scope !== 'all' || interactive)),
    'Shared notes and undo events reuse an existing frame.')
  const frame = readFrame(framePath, interactive, event)
  if (beforePath) {
    requireFact(frame?.type.startsWith('image/') && mediaTypes[extname(beforePath).toLowerCase()]?.startsWith('image/'),
      'A visual comparison requires two raster screenshots.')
    const before = readFrame(beforePath, false, event)
    requireFact(before.content !== frame.content, 'The comparison screenshots are identical.')
    frame.before = before
  }
  const destination = join(directory, `${String(journal.length + 1).padStart(6, '0')}.json`)
  const temporary = mkdtempSync(join(directory, '.record-'))
  try {
    const path = join(temporary, 'event.json')
    writeFileSync(path, `${JSON.stringify({ scope, event, frame })}\n`)
    linkSync(path, destination)
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}

function renderFrame(frame, event) {
  if (frame.type === 'prototype') return frame.content
  const label = escape(event.alt || event.title)
  if (frame.type === 'text/html') {
    const restriction = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">`
    const source = escape(`<!doctype html><meta charset="utf-8">${restriction}${frame.content}`)
    return `<iframe class="review-board__capture" sandbox tabindex="-1" inert title="${label}" srcdoc="${source}"></iframe>`
  }
  const src = `data:${frame.type};base64,${frame.content}`
  if (frame.type.startsWith('image/')) {
    const image = `<img class="review-board__capture" data-replay-capture src="${src}" alt="${label}">`
    if (!frame.before) return image
    return `<div class="review-board__frame-comparison" data-replay-comparison>
  <img class="review-board__capture" src="data:${frame.before.type};base64,${frame.before.content}" alt="" aria-hidden="true">
  ${image}
</div>`
  }
  return `<video class="review-board__capture" data-replay-capture src="${src}" aria-label="${label}" controls muted playsinline preload="metadata"></video>`
}

function renderEvent({ event, frame }) {
  const attributes = {
    'data-evolution-step': event.id,
    'data-short-title': event.shortTitle,
    'data-kind': event.kind,
    'data-outcome': event.outcome,
    'data-frame-ref': event.restore,
    'data-duration-ms': event.durationMs?.toString(),
  }
  const attrs = Object.entries(attributes).filter(([, value]) => value !== undefined)
    .map(([name, value]) => ` ${name}="${escape(value)}"`).join('')
  const references = event.references?.map(({ title, url, take }) =>
    `<li><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a> · ${escape(take)}</li>`,
  ).join('')
  return [
    `<li${attrs}>`,
    `<strong>${escape(event.title)}</strong><p>${escape(event.note)}</p>`,
    event.change && `<p data-step-change>${escape(event.change)}</p>`,
    references && `<ul data-step-references>${references}</ul>`,
    frame && event.id !== 'base' && `<template data-frame>${renderFrame(frame, event)}</template>`,
    '</li>',
  ].filter(Boolean).join('\n')
}

function fillSection(html, name, content) {
  const start = `<!-- replay:${name}:start -->`
  const end = `<!-- replay:${name}:end -->`
  const startIndex = html.indexOf(start)
  const endIndex = html.indexOf(end, startIndex + start.length)
  requireFact(startIndex !== -1 && endIndex !== -1, `Missing review-board markers for ${name}.`)
  return `${html.slice(0, startIndex + start.length)}\n${content}\n${html.slice(endIndex)}`
}

function render(round, directory, variant) {
  requireFact(variants.includes(variant), 'Pass the variant number (1, 2, or 3) to render.')
  const journal = readJournal(directory)
  const baseline = journal[0]
  requireFact(baseline?.event.id === 'base', 'No exploration baseline has been captured for this round.')
  const final = journal.findIndex(({ scope, event }) => scope === variant && event.id === 'final')
  requireFact(final !== -1, `Variant ${variant} needs a recorded final prototype.`)
  const destination = join(round, variant)
  const board = join(destination, 'index.html')
  requireFact(
    existsSync(board),
    `Missing board template: ${board}\n` +
      `  render injects the replay into an existing board, so copy the template first:\n` +
      `    mkdir -p ${destination} && cp references/review-board.html ${board}\n` +
      `  then replace {{concept_name}} and {{concept_axis}} before rendering.`,
  )
  const steps = journal.slice(0, final + 1).filter(({ scope }) => scope === 'all' || scope === variant)
  let html = fillSection(readFileSync(board, 'utf8'), 'base', baseline.frame.content)
  html = fillSection(html, 'steps', steps.map(renderEvent).join('\n'))
  const temporary = mkdtempSync(join(destination, '.render-'))
  try {
    const path = join(temporary, 'index.html')
    writeFileSync(path, html)
    renameSync(path, board)
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}

try {
  const [command, round, scope, metadataPath, framePath, beforePath] = process.argv.slice(2)
  requireFact(round && ['record', 'render'].includes(command),
    'Usage: node design-replay.mjs record <round> <all|1|2|3> <event.json> [frame] [before-screenshot] or render <round> <1|2|3>.')
  const directory = join(round, 'replay')
  if (command === 'record') record(directory, scope, metadataPath, framePath, beforePath)
  else render(round, directory, scope)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

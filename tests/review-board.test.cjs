// Test the shipped HTML in a DOM, without loading prototype scripts or touching the OS clipboard.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { JSDOM } = require('jsdom')

const template = name => readFileSync(resolve(__dirname, '../references', name), 'utf8')
const title = '只重试网络错误'

function openBoard(t, path, round = '1') {
  const { window } = new JSDOM(template('review-board.html'), {
    url: 'file:///test/' + path, runScripts: 'outside-only'
  })
  t.after(() => window.close())
  const doc = window.document
  doc.querySelector('main').dataset.round = round
  doc.querySelector('h1').textContent = title
  window.eval(doc.querySelector('script[type=module]').textContent)
  return doc
}

const flush = () => new Promise(resolve => setImmediate(resolve))

test('all three overview links lead to boards sharing the same baseline and return link', t => {
  const index = new JSDOM(template('overview.html'), { url: 'file:///test/rounds/002/index.html' })
  t.after(() => index.window.close())
  const links = [...index.window.document.links].map(a => a.href)
  assert.deepEqual(links, [1, 2, 3].map(i => 'file:///test/rounds/002/' + i + '/index.html'))
  for (const link of links) {
    const doc = openBoard(t, link.slice('file:///test/'.length))
    assert.equal(doc.querySelector('iframe').src, 'file:///test/rounds/002/before.html')
    assert.equal(doc.querySelector('.review-board__back').href, index.window.location.href)
  }
})

for (const action of ['retry', 'diverge', 'converge']) {
  test(action + ' uses the actual round even when the template default was copied', async t => {
    const doc = openBoard(t, 'rounds/002/3/index.html')
    let message
    doc.defaultView.navigator.clipboard = { writeText: async value => { message = value } }
    const button = doc.querySelector('[data-action="' + action + '"]')
    button.click()
    await flush()
    assert.match(message, /第 2 轮/)
    assert.equal(message.includes(title), action !== 'retry')
    const manual = doc.querySelector('.review-board__manual')
    assert.ok(manual.hidden)
    doc.defaultView.navigator.clipboard.writeText = async () => { throw new Error('denied') }
    button.click()
    await flush()
    assert.equal(manual.hidden, false)
    assert.equal(manual.value, message)
    assert.equal(manual.selectionEnd - manual.selectionStart, message.length)
  })
}

test('standalone export uses explicit round and ignores a late clipboard rejection', async t => {
  const doc = openBoard(t, 'export/1/index.html', '7')
  let rejectFirst
  const clipboard = { writeText: () => new Promise((_, reject) => { rejectFirst = reject }) }
  doc.defaultView.navigator.clipboard = clipboard
  doc.querySelector('[data-action="retry"]').click()
  clipboard.writeText = async () => {}
  doc.querySelector('[data-action="converge"]').click()
  await flush()
  rejectFirst(new Error('denied'))
  await flush()
  const manual = doc.querySelector('.review-board__manual')
  assert.ok(manual.hidden)
  assert.match(manual.value, /第 7 轮/)
  assert.ok(manual.value.includes(title))
})

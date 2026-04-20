import assert from 'node:assert/strict'
import test from 'node:test'
import type { Request } from 'express'
import { readLanguage, readRemixConfig, readStory } from './studio.validator'

function makeReq(body: unknown): Request {
  return { body } as Request
}

test('readStory trims the incoming story text', () => {
  const req = makeReq({ story: '  hello world  ' })
  assert.equal(readStory(req), 'hello world')
})

test('readLanguage falls back when unsupported value is provided', () => {
  assert.equal(readLanguage('spanish'), 'english')
  assert.equal(readLanguage('hindi'), 'hindi')
})

test('readRemixConfig limits assets to 20', () => {
  const req = makeReq({
    assets: new Array(24).fill('https://asset.local/file.mp4'),
    prompt: 'remix',
  })
  const remix = readRemixConfig(req)
  assert.equal(remix.assets.length, 20)
})


import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateTagAge } from './tagAge.js'

test('estimates the oldest short-tag era', () => {
  const result = estimateTagAge('#2PP', 2026)
  assert.equal(result.era, 'Early–mid 2012')
  assert.equal(result.ageLabel, 'About 13–14 years old')
  assert.equal(result.tagLength, 3)
})

test('normalizes a leading hash, whitespace, case, and O alias before counting', () => {
  const result = estimateTagAge(' #pO2 ', 2026)
  assert.equal(result.tagLength, 3)
})

test('keeps the uncovered five- and six-character ranges explicitly uncertain', () => {
  assert.equal(estimateTagAge('ABCDE', 2026).confidence, 'Very low')
  assert.equal(estimateTagAge('ABCDEF', 2026).era, 'Legacy tag; roughly 2012–2014')
})

test('uses distinct estimates at the seven- and eight-character boundaries', () => {
  assert.equal(estimateTagAge('ABCDEFG', 2026).era, 'Late 2012–2014')
  assert.equal(estimateTagAge('ABCDEFGH', 2026).era, '2013–2014')
})

test('treats nine or more characters as the modern open-ended band', () => {
  const result = estimateTagAge('ABCDEFGHIJ', 2026)
  assert.equal(result.era, '2015 or later')
  assert.equal(result.ageLabel, 'Up to 11 years old')
})

test('rejects empty or non-alphanumeric tags', () => {
  assert.equal(estimateTagAge(''), null)
  assert.equal(estimateTagAge('AB'), null)
  assert.equal(estimateTagAge('AB-12'), null)
})

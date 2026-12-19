import assert from 'node:assert/strict'
import { ApiError } from './client'
import { upgradeAction } from './errors'
import { setUpgradeOpener } from '../upgrade'

const opened: string[] = []
const unregister = setUpgradeOpener((message) => opened.push(message))
for (const canUpgrade of [false, undefined, true]) {
  const error = new ApiError(402, 'QUOTA_EXCEEDED', 'limit', { canUpgrade })
  assert.equal(Boolean(upgradeAction(error)), canUpgrade === true)
}
upgradeAction(new ApiError(402, 'PLAN_REQUIRED', 'paid feature'))
unregister()
assert.deepEqual(opened, ['limit', 'paid feature'])

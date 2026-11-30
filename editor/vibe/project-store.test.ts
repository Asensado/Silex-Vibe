/** @jest-environment node */
import { afterEach, describe, expect, it } from '@jest/globals'
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { ConflictError, ProjectRecord, ProjectStore } from './project-store'
Object.assign(globalThis, { IDBKeyRange })
const stores: ProjectStore[] = []
const factory = new IDBFactory()
const project = (): ProjectRecord => ({ id: 'site', name: 'My website', revision: 0, updatedAt: '', data: { pages: [{ id: 'home', component: '<h1>Hello</h1>' }] } })
function storage(name = `test-${Math.random()}`) { const store = new ProjectStore(name, factory); stores.push(store); return store }
afterEach(async () => { await Promise.all(stores.splice(0).map(store => store.close())) })
describe('transactional local project persistence', () => {
  it('saves independent projects and immutable recovery snapshots', async () => {
    const store = storage()
    const first = await store.save(project(), 0)
    const second = await store.save({ ...first, name: 'Renamed' }, 1)
    await store.save({ ...project(), id: 'another' }, 0)
    expect((await store.get('site'))?.name).toBe('Renamed')
    expect(second.revision).toBe(2)
    expect((await store.list()).length).toBe(2)
    expect((await store.history('site')).map(p => p.name)).toEqual(['Renamed', 'My website'])
  })
  it('atomically rejects simultaneous stale writes from two tabs', async () => {
    const first = storage('shared-tabs')
    const second = storage('shared-tabs')
    const saved = await first.save(project(), 0)
    const results = await Promise.allSettled([first.save({ ...saved, name: 'First edit' }, 1), second.save({ ...saved, name: 'Second edit' }, 1)])
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1)
    const rejected = results.find(r => r.status === 'rejected') as PromiseRejectedResult
    expect(rejected.reason).toBeInstanceOf(ConflictError)
    expect((await first.history('site')).length).toBe(2)
  })
  it('retains only the last twenty revisions', async () => {
    const store = storage()
    let record = project()
    for (let i = 0; i < 25; i++) record = await store.save(record, record.revision)
    const history = await store.history('site')
    expect(history).toHaveLength(20)
    expect(history[0].revision).toBe(25)
    expect(history[19].revision).toBe(6)
  })
  it('rejects stale deletions, then removes the project and its history together', async () => {
    const store = storage()
    await store.save(project(), 0)
    await expect(store.remove('site', 0)).rejects.toBeInstanceOf(ConflictError)
    expect(await store.get('site')).toBeDefined()
    await store.remove('site', 1)
    expect(await store.get('site')).toBeUndefined()
    expect(await store.history('site')).toEqual([])
  })
})

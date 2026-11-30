import { expect, afterEach, afterAll, it, describe } from '@jest/globals'
import { ServerConfig } from '../config'
import { FsStorage as BaseFsStorage } from './FsStorage'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'
import { WEBSITE_DATA_FILE } from '~/common/constants'
import { EMPTY_WEBSITE } from '~/common/types'

const testDirectory = mkdtempSync(join(tmpdir(), 'silex-storage-tests-'))
const storageRootPath = join(testDirectory, 'storage')
const initializations: Promise<void>[] = []
// The retained connector starts initialization in its constructor. Wait for the
// real work before cleanup; a fixed sleep can leave writes running after tests.
class FsStorage extends BaseFsStorage {
  protected initFs() {
    const pending = super.initFs()
    initializations.push(pending)
    return pending
  }
}
const assetsFolder = 'assets'
const dummySession = {}
const dummyId = 'dummy id'
const dummyWebsite = {
  pages: [],
  assets: [],
  styles: [],
  settings: {},
  fonts: [],
  symbols: [],
  publication: {},
}

afterEach(async () => {
  await Promise.all(initializations.splice(0))
})

afterAll(() => {
  rmSync(testDirectory, { recursive: true, force: true })
})

describe('FsStorage website', () => {
  it('should create the root folder', async () => {
    expect(() => statSync(storageRootPath)).toThrow()
    const connector = new FsStorage({} as ServerConfig, {
      path: storageRootPath,
      assetsFolder,
    })
    await Promise.all(initializations)
    expect(() => statSync(storageRootPath)).not.toThrow()
  })
  it('should create a new website', async () => {
    const connector = new FsStorage({} as ServerConfig, {
      path: storageRootPath,
      assetsFolder,
    })
    const id = await connector.createWebsite(dummySession, { name: 'dummy name', connectorUserSettings: {} })
    expect(id).toBeDefined()
    expect(() => statSync(join(storageRootPath, id, WEBSITE_DATA_FILE))).not.toThrow()
    const content = readFileSync(join(storageRootPath, id, WEBSITE_DATA_FILE), 'utf8')
    const parsed = JSON.parse(content)
    expect(parsed).toEqual(EMPTY_WEBSITE)
  })
})

describe('FsStorage path confinement', () => {
  function connector() {
    return new FsStorage({} as ServerConfig, {
      path: storageRootPath,
      assetsFolder,
    })
  }

  it('should read an asset of the website', async () => {
    const storage = connector()
    const id = await storage.createWebsite(dummySession, { name: 'dummy name', connectorUserSettings: {} })
    await storage.writeAssets(dummySession, id, [{ path: '/asset.txt', content: 'hello' }])
    const content = await storage.readAsset(dummySession, id, 'asset.txt')
    expect(content.toString()).toBe('hello')
  })

  it('should refuse an asset name which leads out of the website', async () => {
    const storage = connector()
    const id = await storage.createWebsite(dummySession, { name: 'dummy name', connectorUserSettings: {} })
    await expect(storage.readAsset(dummySession, id, '../../../../etc/hostname')).rejects.toThrow()
    await expect(storage.writeAssets(dummySession, id, [{ path: '/../../../pwned.txt', content: 'pwned' }])).rejects.toThrow()
  })

  it('should refuse a website id which leads out of the storage folder', async () => {
    await expect(connector().updateWebsite(dummySession, '../../evil', dummyWebsite as any)).rejects.toThrow()
  })
})

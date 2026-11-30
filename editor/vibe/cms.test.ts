import { afterEach, describe, expect, it } from '@jest/globals'
import grapesjs, { Editor } from 'grapesjs'
import { deserialize, serialize } from 'node:v8'
Object.assign(globalThis, { structuredClone: (value: unknown) => deserialize(serialize(value)) })
import { LocalCms } from './cms'
import { CmsData, cmsPageId, entryHtml, validateCms } from './cms-data'
import { ensureSharedLayout, sharedSymbol, syncSharedLayout } from './shared-layout'
import { parseProject, serializeProject } from './project-format'
import { baseCss, initialProject } from './templates'
let editor: Editor
function create() {
  editor = grapesjs.init({ headless: true, storageManager: false, telemetry: false })
  const cms = new LocalCms(editor)
  editor.loadProjectData(initialProject(true, editor.Parser.parseCss(baseCss)))
  ensureSharedLayout(editor)
  return cms
}
const content = (): CmsData => ({ version: 1, collections: [{ id: 'articles', name: 'Articles', entries: [{ id: 'first-entry', title: 'Hello world', slug: 'hello-world', summary: 'First post', body: 'First paragraph.\n\nSecond paragraph.', image: '', published: true }, { id: 'private-draft', title: 'Private draft', slug: 'private-draft', summary: '', body: 'Unpublished content', image: '', published: false }] }] })
afterEach(() => editor?.destroy())
describe('simple local CMS', () => {
  it('generates only included detail pages and updates collection lists', () => {
    const cms = create()
    cms.apply(content())
    cms.insertCollection('articles')
    expect(editor.Pages.getAll()).toHaveLength(2)
    expect(editor.Pages.get('cms-articles-hello-world')).toBeDefined()
    expect(editor.getHtml()).toContain('Read Hello world')
    expect(editor.getHtml()).not.toContain('Private draft')
    const next = cms.get(); next.collections[0].entries[0].title = 'Updated title'
    cms.apply(next)
    expect(editor.getHtml()).toContain('Read Updated title')
    editor.Pages.select('cms-articles-hello-world')
    expect(editor.getHtml()).toContain('Updated title')
    expect(editor.getHtml()).toContain('Second paragraph.')
    expect(editor.getHtml()).toContain('Your studio')
  })
  it('retains collections, drafts, bindings and shared symbols in editable exports', () => {
    const cms = create()
    cms.apply(content()); cms.insertCollection('articles')
    const parsed = parseProject(serializeProject('CMS site', editor.getProjectData()))
    editor.loadProjectData(parsed.data)
    expect(cms.get().collections[0].entries).toHaveLength(2)
    expect(cms.get().collections[0].entries[1].published).toBe(false)
    expect(editor.Components.getSymbols().filter(s => s.get('vibeSharedRole'))).toHaveLength(2)
    const next = cms.get(); next.collections[0].entries[0].published = false; cms.apply(next)
    expect(editor.Pages.getAll()).toHaveLength(1)
    expect(editor.getHtml()).not.toContain('Read Hello world')
  })
  it('preserves hand-authored detail sections when content or URL slugs change', () => {
    const cms = create(); cms.apply(content())
    const page = editor.Pages.get('cms-articles-hello-world')!
    const root = page.getMainComponent()
    root.append('<section><h2>Hand-authored design</h2><p>Keep this custom section.</p></section>')
    const next = cms.get(); next.collections[0].entries[0].slug = 'new-url'; next.collections[0].entries[0].body = 'Updated CMS body'
    cms.apply(next)
    const renamed = editor.Pages.get('cms-articles-new-url')!
    expect(editor.Pages.get('cms-articles-hello-world')).toBeUndefined()
    const html = editor.getHtml({ component: renamed.getMainComponent() })
    expect(html).toContain('Hand-authored design')
    expect(html).toContain('Updated CMS body')
    expect(html).not.toContain('First paragraph.')
    expect(html.match(/<main/g)).toHaveLength(1)
    expect(renamed.getMainComponent().components().at(-1).get('tagName')).toBe('footer')
  })
  it('rejects duplicate slugs and unsafe images before changing the project', () => {
    const cms = create(); cms.apply(content())
    const before = editor.getProjectData()
    const bad = cms.get(); bad.collections[0].entries[1].slug = 'hello-world'
    expect(() => cms.apply(bad)).toThrow()
    expect(editor.getProjectData()).toEqual(before)
    bad.collections[0].entries[1].slug = 'different'
    bad.collections[0].entries[0].image = 'javascript:alert(1)'
    expect(() => cms.apply(bad)).toThrow()
    expect(editor.getProjectData()).toEqual(before)
  })
  it('escapes title, body and summary instead of interpreting content as code', () => {
    const data = content(); const collection = data.collections[0]; const entry = collection.entries[0]
    entry.title = '<img onerror=alert(1)>'; entry.body = '<script>parent.alert(1)</script>'
    const html = entryHtml(collection, entry)
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
    expect(() => validateCms(data)).not.toThrow()
    expect(cmsPageId(collection, entry)).toBe('cms-articles-hello-world')
  })
})
describe('site-wide shared layout', () => {
  it('adds one linked header and footer to every page and propagates edits', () => {
    create()
    editor.Pages.add({ id: 'about', name: 'About', component: '<main><h1>About us</h1></main>' })
    syncSharedLayout(editor)
    const header = sharedSymbol(editor, 'header')!
    header.components().at(0).components('A shared brand')
    for (const page of editor.Pages.getAll()) {
      const html = editor.getHtml({ component: page.getMainComponent() })
      expect(html).toContain('A shared brand')
      expect(html.match(/Your studio. Made with care./g)).toHaveLength(1)
    }
    expect(syncSharedLayout(editor)).toBe(false)
    expect(ensureSharedLayout(editor)).toBe(false)
  })
})

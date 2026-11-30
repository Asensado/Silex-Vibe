import { afterEach, describe, expect, it } from '@jest/globals'
import grapesjs, { Editor } from 'grapesjs'
import bodyRemap from '~/editor/grapesjs/body-remap'
import { parseProject, serializeProject } from './project-format'
import { baseCss, initialProject } from './templates'
let editor: Editor
function create() {
  const container = document.createElement('div')
  document.body.append(container)
  editor = grapesjs.init({ container, headless: true, storageManager: false, telemetry: false, plugins: [bodyRemap] })
  return editor
}
afterEach(() => { editor?.destroy(); document.body.replaceChildren() })
describe('retained GrapesJS engine with the portable project format', () => {
  it('keeps nested components, styles and multiple pages through export and import', () => {
    const ed = create()
    ed.loadProjectData(initialProject(true, ed.Parser.parseCss(baseCss)))
    const section = ed.getWrapper()!.append('<section><h2>Nested heading</h2><p>Nested paragraph</p></section>')[0]
    section.addStyle({ padding: '24px', display: 'flex' })
    ed.Pages.add({ id: 'contact', name: 'Contact', component: '<main><h1>Contact us</h1></main>' })
    const data = ed.getProjectData()
    const imported = parseProject(serializeProject('Studio', data))
    ed.loadProjectData(imported.data)
    expect(ed.Pages.getAll()).toHaveLength(2)
    expect(ed.getHtml()).toContain('Nested heading')
    expect(ed.getCss()).toContain('padding:24px')
    expect(ed.getCss()).toContain('@media')
    ed.Pages.select('contact')
    expect(ed.getHtml()).toContain('Contact us')
  })
  it('keeps ordinary image and form models valid for saving', () => {
    const ed = create()
    ed.loadProjectData(initialProject(false))
    ed.getWrapper()!.append({ type: 'image', src: '', attributes: { alt: 'A descriptive alternative' } })
    ed.getWrapper()!.append('<form><label for="email">Email</label><input id="email" type="email"><button type="submit">Send</button></form>')
    expect(() => parseProject(serializeProject('Images and forms', ed.getProjectData()))).not.toThrow()
  })
  it('round-trips linked symbols without flattening their editable instances', () => {
    const ed = create()
    ed.loadProjectData(initialProject(false))
    const selected = ed.getWrapper()!.append('<section><h2>Shared section</h2></section>')[0]
    const symbol = ed.Components.addSymbol(selected)!
    const second = ed.Components.addSymbol(symbol)!
    ed.getWrapper()!.append(second)
    expect(ed.Components.getSymbols()).toHaveLength(1)
    const parsed = parseProject(serializeProject('Components', ed.getProjectData()))
    ed.loadProjectData(parsed.data)
    expect(ed.Components.getSymbols()).toHaveLength(1)
    expect(ed.getHtml().match(/Shared section/g)).toHaveLength(2)
  })
})

import { afterEach, describe, expect, it } from '@jest/globals'
import grapesjs, { Editor } from 'grapesjs'
import cssProps from '~/editor/grapesjs/css-props'
import { bindInspectorTabs, bindPropertySearch, bindRailKeyboard, configureInspector } from './inspector'
let editor: Editor
function create() {
  editor = grapesjs.init({ headless: true, storageManager: false, telemetry: false, plugins: [cssProps], styleManager: { sectors: [
    { id: 'general', name: 'Layout', properties: ['display', 'position', 'gap'] },
    { id: 'dimension', name: 'Size', properties: ['width', 'height', 'margin', 'padding'] },
    { id: 'typography', name: 'Typography', properties: ['color'] },
    { id: 'decorations', name: 'Appearance', properties: ['background-color'] },
    { id: 'position', name: 'Position', properties: [] },
    { id: 'extra', name: 'Effects', properties: [] },
  ] } })
  editor.trigger('load')
  return editor
}
afterEach(() => { editor?.destroy(); document.body.replaceChildren() })
describe('organized native styling controls', () => {
  it('preserves project data while reorganizing controls, and edits real responsive CSS through the moved spacing control', () => {
    const ed = create()
    ed.setComponents('<main class="sample"><h1>Keep my work</h1></main>')
    const rule = ed.Css.setRule('.sample', { 'margin-top': '12px', display: 'flex' }, { atRuleType: 'media', atRuleParams: '(max-width: 767px)' })
    ed.StyleManager.select(rule)
    const before = ed.getProjectData()
    configureInspector(ed)
    expect(ed.getProjectData()).toEqual(before)
    ed.StyleManager.select(rule)
    const margin = ed.StyleManager.getProperty('spacing', 'margin') as any
    margin.getProperty('margin-top').upValue('0px')
    expect(rule.getStyle()['margin-top']).toBe('0px')
    expect(rule.getStyle().display).toBe('flex')
    expect(ed.getCss()).toContain('@media')
    expect(ed.StyleManager.getProperty('dimension', 'margin')).toBeUndefined()
    expect(ed.StyleManager.getProperty('position', 'top')).toBeDefined()
    expect(ed.StyleManager.getProperty('general', 'top')).toBeUndefined()
    const display = ed.StyleManager.getProperty('general', 'display')!
    expect(display.get('options').some(option => typeof option !== 'string' && option.id === 'grid')).toBe(true)
    // An additional initialization must not duplicate controls.
    configureInspector(ed)
    expect(ed.StyleManager.getSector('spacing')!.getProperties().filter(property => property.getId() === 'margin')).toHaveLength(1)
  })
  it('filters properties, restores accordion state when cleared, and never changes project CSS', () => {
    const ed = create(); configureInspector(ed)
    const root = document.createElement('div')
    for (const sector of ed.StyleManager.getSectors().models) {
      const node = document.createElement('div'); node.className = `gjs-sm-sector__${sector.getId()}`
      sector.getProperties().forEach(property => { const field = document.createElement('div'); field.className = `gjs-sm-property__${property.getId()}`; node.append(field) })
      root.append(node)
      sector.setOpen(false)
    }
    const input = document.createElement('input'); const status = document.createElement('p')
    const before = ed.getProjectData()
    const search = bindPropertySearch(ed, input, root, status)
    input.value = 'padding'; input.dispatchEvent(new Event('input'))
    expect(root.querySelector<HTMLElement>('.gjs-sm-property__padding')!.hidden).toBe(false)
    expect(root.querySelector<HTMLElement>('.gjs-sm-property__margin')!.hidden).toBe(true)
    expect(ed.StyleManager.getSector('spacing')!.isOpen()).toBe(true)
    input.value = 'no-such-property'; input.dispatchEvent(new Event('input'))
    expect(status.textContent).toContain('No matching')
    input.value = ''; input.dispatchEvent(new Event('input'))
    expect(ed.StyleManager.getSector('spacing')!.isOpen()).toBe(false)
    expect(root.querySelector<HTMLElement>('.gjs-sm-property__margin')!.hidden).toBe(false)
    expect(ed.getProjectData()).toEqual(before)
    search.dispose()
  })
})
describe('keyboard-accessible workspace navigation', () => {
  it('switches actual inspector panes with keyboard focus and correct tab states', () => {
    const root = document.createElement('div')
    root.innerHTML = '<button data-inspector-tab="style" aria-selected="true">Style</button><button data-inspector-tab="settings" aria-selected="false">Settings</button><section data-inspector-pane="style"></section><section data-inspector-pane="settings" hidden></section>'
    document.body.append(root)
    bindInspectorTabs(root)
    const tabs = root.querySelectorAll<HTMLButtonElement>('button')
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    expect(document.activeElement).toBe(tabs[1])
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(root.querySelector<HTMLElement>('[data-inspector-pane="style"]')!.hidden).toBe(true)
    expect(root.querySelector<HTMLElement>('[data-inspector-pane="settings"]')!.hidden).toBe(false)
  })
  it('moves rail focus without unexpectedly opening another panel', () => {
    const rail = document.createElement('nav')
    rail.innerHTML = '<button data-tab="blocks" aria-pressed="true">Add</button><button data-tab="layers" aria-pressed="false">Navigator</button>'
    document.body.append(rail); bindRailKeyboard(rail)
    const buttons = rail.querySelectorAll<HTMLButtonElement>('button')
    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    expect(document.activeElement).toBe(buttons[1])
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
  })
})

import { describe, expect, it } from '@jest/globals'
import { readFileSync } from 'node:fs'
import { iconMarkup, iconPaths, installIcons, legacyIcons } from './icons'

describe('self-contained designer icons', () => {
  it('covers every legacy font icon referenced by the installed engine', () => {
    const engine = readFileSync('node_modules/grapesjs/dist/grapes.mjs', 'utf8')
    const used = new Set(engine.match(/\bfa-[a-z][a-z0-9-]*/g))
    for (const name of used) expect(legacyIcons[name]).toBeDefined()
    for (const name of Object.values(legacyIcons)) expect(iconPaths[name]).toBeDefined()
  })
  it('renders every original glyph as accessible decorative inline SVG, without fonts or external references', () => {
    const root = document.createElement('div')
    for (const name of Object.keys(iconPaths) as (keyof typeof iconPaths)[]) {
      root.innerHTML = iconMarkup(name)
      expect(root.querySelector('svg[aria-hidden="true"][focusable="false"]')).not.toBeNull()
      expect(root.querySelector('svg')!.children.length).toBeGreaterThan(0)
      expect(root.querySelector('image,use,script,foreignObject')).toBeNull()
      expect(root.querySelector('[href],[src],[onload]')).toBeNull()
    }
  })
  it('repairs engine glyphs added later and updates changed eye/caret states without duplicating icons', async () => {
    const root = document.createElement('div')
    const stop = installIcons(root)
    const control = document.createElement('button')
    control.className = 'fa fa-eye'; control.setAttribute('aria-label', 'Toggle layer visibility')
    root.append(control)
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(control.getAttribute('data-rendered-icon')).toBe('eye')
    control.className = 'fa fa-eye-slash'
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(control.getAttribute('data-rendered-icon')).toBe('eye-off')
    expect(control.querySelectorAll('svg')).toHaveLength(1)
    expect(control.getAttribute('aria-label')).toBe('Toggle layer visibility')
    stop()
  })
})

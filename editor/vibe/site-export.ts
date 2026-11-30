// Silex Vibe — Copyright (c) 2026 Asensado. AGPL-3.0-only.
import type { Editor } from 'grapesjs'
import { htmlDocument, MAX_PROJECT_BYTES, pageFilename, serializeProject, validateProject } from './project-format'
export function renderPage(editor: Editor, index: number, projectName: string): string {
  const page = editor.Pages.getAll()[index]
  if (!page) throw new Error('Page not found.')
  const component = page.getMainComponent()
  return htmlDocument(String(page.get('seoTitle') || page.getName() || projectName), editor.getHtml({ component }), editor.getCss({ component }) || '')
}
export async function buildSiteArchive(editor: Editor, projectName: string): Promise<Uint8Array> {
  const project = editor.getProjectData()
  validateProject(project)
  if (new Blob([JSON.stringify(project)]).size > MAX_PROJECT_BYTES) throw new Error('Project exceeds the 8 MiB export limit. Export editable JSON and reduce image sizes.')
  const { zipSync, strToU8 } = await import('fflate')
  const files: Record<string, Uint8Array> = {}
  const assets = new Map<string, string>()
  const extractAssets = (source: string) => source.replace(/data:image\/(png|jpeg|gif|webp);base64,[a-z\d+/=]+/gi, uri => {
    let path = assets.get(uri)
    if (!path) {
      const [, ext, payload] = uri.match(/^data:image\/(\w+);base64,(.*)$/i)!
      path = `assets/image-${assets.size + 1}.${ext}`
      files[path] = Uint8Array.from(atob(payload), character => character.charCodeAt(0))
      assets.set(uri, path)
    }
    return path
  })
  editor.Pages.getAll().forEach((page, index) => {
    const filename = pageFilename(page.getId(), index)
    if (files[filename]) throw new Error('Two page filenames collide. Change the duplicate page ID before exporting.')
    files[filename] = strToU8(extractAssets(renderPage(editor, index, projectName)))
  })
  files['project.silex.json'] = strToU8(serializeProject(projectName, project))
  files['README.txt'] = strToU8('Open index.html to view your site. Each page includes its CSS. Local images are included in assets/. Remote image URLs remain external dependencies. CMS entries included in the website become static detail pages; drafts stay in the editable project only. project.silex.json is the editable backup and may contain private drafts; keep it private when uploading your public website. Forms need a backend for submissions. No Silex Vibe runtime is needed.\n')
  return zipSync(files, { level: 6 })
}

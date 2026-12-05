// Nettoie la sortie de build des fichiers que l'uploadeur de Sites refuse
// (fichiers cachés et source maps), puis écrit le service worker avec la liste
// exacte des fichiers de ce build, pour que l'application marche hors ligne.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const client = join(dist, 'client')

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

/** Toutes les URLs relatives d'un dossier, en séparateurs POSIX. */
function walk(dir, base = dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      walk(path, base, out)
      continue
    }
    out.push(relative(base, path).split(/[\\/]/).join('/'))
  }
  return out
}

clean(dist)

// Le manifeste fait partie du contrat de build : une icône absente ferait
// échouer l'installation chez l'élève sans aucun message visible.
const manifestFile = join(client, 'manifest.webmanifest')
if (!existsSync(manifestFile)) throw new Error('manifest.webmanifest manquant dans le build')
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
for (const icon of manifest.icons ?? []) {
  const iconFile = join(client, icon.src.replace(/^\//, ''))
  if (!existsSync(iconFile)) throw new Error(`icône du manifeste manquante : ${icon.src}`)
}

// La coquille d'abord : c'est elle que les navigations hors ligne retrouvent.
const files = walk(client).filter((file) => file !== 'sw.js')
const precache = ['/index.html', ...files.filter((file) => file !== 'index.html').map((file) => `/${file}`)]

// L'empreinte des noms de fichiers sert de version : deux builds identiques
// gardent le même cache, un fichier modifié en crée un nouveau.
const version = createHash('sha256').update(precache.join('|')).digest('hex').slice(0, 12)

const template = readFileSync(new URL('./sw.template.js', import.meta.url), 'utf8')
const serviceWorker = template.replaceAll('__VERSION__', version).replaceAll('__PRECACHE__', JSON.stringify(precache, null, 2))
writeFileSync(join(client, 'sw.js'), serviceWorker)

console.log(`sw.js écrit : ${precache.length} fichiers précachés (version ${version})`)

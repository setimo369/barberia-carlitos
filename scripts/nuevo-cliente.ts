import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const nuevoNombre = process.argv.slice(2).join(' ').trim()

if (!nuevoNombre) {
  console.error('❌ Escribe el nombre del negocio. Ejemplo: npm run cliente "Barbería El Rey"')
  process.exit(1)
}

const configPath = join(process.cwd(), 'src', 'brand.config.ts')
let content = readFileSync(configPath, 'utf-8')

// Reemplaza el valor de name: '...' o name: "..." en src/brand.config.ts
content = content.replace(/(name:\s*)(['"`])(.*?)\2/, `$1'${nuevoNombre.replace(/'/g, "\\'")}'`)
writeFileSync(configPath, content, 'utf-8')

console.log(`✅ Nombre actualizado a "${nuevoNombre}" en src/brand.config.ts`)

// Regenera los íconos y el manifiesto PWA automáticamente
execSync('npm run icons', { stdio: 'inherit' })

console.log(`\n🚀 ¡Listo! Ahora solo sube los cambios con:`)
console.log(`   git add .; git commit -m "Cliente: ${nuevoNombre}"; git push\n`)

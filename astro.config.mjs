import { defineConfig } from 'astro/config'
const [owner, repo] = (process.env.GITHUB_REPOSITORY || '').split('/')
const host = owner && owner.toLowerCase() + '.github.io'
export default defineConfig({
  output: 'static',
  site: host ? 'https://' + host : undefined,
  base: repo && repo.toLowerCase() !== host ? '/' + repo : '/',
  devToolbar: {enabled:false}
})

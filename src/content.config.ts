import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

const httpsUrl = z.string().regex(/^https?:\/\//, 'Expected an http(s) URL')

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()),
    /** Live deployment URL (shown when present). */
    demo: httpsUrl.optional(),
    /** GitHub repository URL (shown when present). */
    repo: httpsUrl.optional(),
    /** Screenshot shown on the project card (path under public/). */
    image: z.string().optional(),
    order: z.number(),
    /** Draft projects stay in the repo but are hidden from the site until made live. */
    draft: z.boolean().default(false),
  }),
})

const certs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/certs' }),
  schema: z.object({
    name: z.string(),
    org: z.string(),
    date: z.string(),
    order: z.number(),
  }),
})

export const collections = { projects, certs }

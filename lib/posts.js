import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const postsDirectory = path.join(process.cwd(), 'posts');
const BUILD_API_URL = (
  process.env.CMS_BUILD_API_URL || 'https://18.204.112.209.sslip.io/cms-build'
).replace(/\/+$/, '');

async function fetchApiPosts() {
  try {
    const res = await fetch(`${BUILD_API_URL}/api/v1/posts?limit=100`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || []).map((p) => ({
      id: p.slug,
      title: p.titulo,
      date: (p.publicado_en || p.creado_en || '').slice(0, 10),
      description: p.seo_description || p.subtitulo || '',
      cover_image: p.cover_image || null,
      source: 'cms',
    }));
  } catch {
    return [];
  }
}

function getLocalMarkdownPosts() {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs
    .readdirSync(postsDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => {
      const id = fileName.replace(/\.md$/, '');
      const fullPath = path.join(postsDirectory, fileName);
      const matterResult = matter(fs.readFileSync(fullPath, 'utf8'));
      return { id, ...matterResult.data, source: 'local' };
    });
}

/**
 * Obtiene todos los posts (desde la API del CMS en AWS + respaldo local) ordenados por fecha
 */
export async function getSortedPostsData() {
  const [apiPosts, localPosts] = await Promise.all([
    fetchApiPosts(),
    Promise.resolve(getLocalMarkdownPosts()),
  ]);

  const seen = new Set(apiPosts.map((p) => p.id));
  const merged = [...apiPosts, ...localPosts.filter((p) => !seen.has(p.id))];

  return merged.sort((a, b) => ((a.date || '') < (b.date || '') ? 1 : -1));
}

/**
 * Obtiene la lista de IDs (slugs) para generar rutas estáticas
 */
export async function getAllPostIds() {
  const posts = await getSortedPostsData();
  return posts.map((p) => ({ id: p.id }));
}

/**
 * Obtiene y procesa el contenido HTML de un post desde la API del CMS (o respaldo local)
 */
export async function getPostData(id) {
  try {
    const res = await fetch(`${BUILD_API_URL}/api/v1/posts/${encodeURIComponent(id)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const p = await res.json();
      const processed = await remark().use(html).process(p.cuerpo || '');
      return {
        id: p.slug,
        title: p.titulo,
        date: (p.publicado_en || p.creado_en || '').slice(0, 10),
        description: p.seo_description || p.subtitulo || '',
        cover_image: p.cover_image || null,
        contentHtml: processed.toString(),
      };
    }
  } catch {
    // Fallback al archivo local si la API no responde
  }

  const fullPath = path.join(postsDirectory, `${id}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const matterResult = matter(fs.readFileSync(fullPath, 'utf8'));
  const processedContent = await remark().use(html).process(matterResult.content);
  return {
    id,
    contentHtml: processedContent.toString(),
    ...matterResult.data,
  };
}

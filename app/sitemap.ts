import { MetadataRoute } from 'next';
import { getWorksForSale } from '@/lib/works';
import { site } from '@/lib/site';

const baseUrl = site.url;

// Rebuilt at most once an hour, so new paintings reach search engines without a deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Core pages
    const routes = ['', '/about', '/contact', '/press', '/faq', '/privacy', '/terms'];

    const pages: MetadataRoute.Sitemap = routes.map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: route === '' ? 'weekly' : 'monthly',
        priority: route === '' ? 1 : 0.8,
    }));

    // One entry per painting still for sale. If the database is unreachable, still serve the core pages.
    let artworks: MetadataRoute.Sitemap = [];
    try {
        const works = await getWorksForSale();
        artworks = works.map((work) => ({
            url: `${baseUrl}/gallery/${work.id}`,
            changeFrequency: 'monthly',
            priority: 0.7,
            images: [work.images[0]],
        }));
    } catch (error) {
        console.error('Sitemap: could not load works', error);
    }

    return [...pages, ...artworks];
}

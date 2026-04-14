export interface SitemapSection {
    title: string;
    url: string;
    children: SitemapChild[];
}

export interface SitemapChild {
    title: string;
    url: string;
}
/**
 * Interface cho Banner Images (carousel banners)
 * Khác với promotional Banner có discount/action
 */
export interface BannerImage {
    id: string;
    imageUrl: string;
    title: string;
    link?: string;
}

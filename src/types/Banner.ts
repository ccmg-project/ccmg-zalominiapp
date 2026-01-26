/**
 * Interface cho Banner data
 */
export interface Banner {
    id: string;
    title: string;
    subtitle: string;
    discount: string;
    actionText: string;
    actionUrl?: string;
    backgroundColor?: string;
}

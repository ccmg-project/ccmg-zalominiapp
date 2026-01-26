export interface FlashcardSet {
    id: string;
    title: string;
    subtitle: string;
    difficulty: string; // Default 'Easy'
    creatorId: string; // Default ''
    isPublic: boolean; // Default true
}

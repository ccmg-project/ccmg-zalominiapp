/**
 * Interface cho nội dung document của topic
 */
export interface TopicDocument {
    title: string;
    content: string;
    sections?: TopicSection[];
    metadata?: TopicMetadata;
}

/**
 * Interface cho section trong topic document
 */
export interface TopicSection {
    id: string;
    heading: string;
    content: string;
    order: number;
}

/**
 * Interface cho metadata của topic
 */
export interface TopicMetadata {
    author?: string;
    lastUpdated?: Date;
    version?: string;
    tags?: string[];
}

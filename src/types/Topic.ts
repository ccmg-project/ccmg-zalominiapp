import { TopicDocument } from './TopicDocument';

export interface Topic {
    id: string;
    name: string;
    doc: TopicDocument;
    createdAt?: Date;
    courseId?: string;
}

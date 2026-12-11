/** Normalized shape used everywhere in the app, regardless of which Open Library endpoint produced it. */
export type Book = {
  id: string;
  title: string;
  authors: string[];
  coverId?: number;
  firstPublishYear?: number;
  editionCount?: number;
};

export type BooksPage = {
  items: Book[];
  page: number;
  totalFound: number;
  hasMore: boolean;
};

export type BooksQueryArgs =
  | {mode: 'subject'; subject: string; page: number}
  | {mode: 'search'; query: string; page: number};

export type OpenLibrarySubjectWork = {
  key: string;
  title: string;
  authors?: {name: string}[];
  cover_id?: number;
  first_publish_year?: number;
  edition_count?: number;
};

export type OpenLibrarySubjectResponse = {
  work_count: number;
  works: OpenLibrarySubjectWork[];
};

export type OpenLibrarySearchDoc = {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  edition_count?: number;
};

export type OpenLibrarySearchResponse = {
  numFound: number;
  docs: OpenLibrarySearchDoc[];
};

export type AuthorRef = {author: {key: string}};

export type OpenLibraryWorkDetails = {
  key: string;
  title: string;
  description?: string | {value: string};
  subjects?: string[];
  covers?: number[];
  authors?: AuthorRef[];
  first_publish_date?: string;
};

export type OpenLibraryAuthor = {
  key: string;
  name: string;
};

export type BookDetails = {
  id: string;
  title: string;
  description: string | null;
  subjects: string[];
  coverId?: number;
  authors: string[];
  firstPublishDate?: string;
};

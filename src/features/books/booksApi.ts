import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {BOOKS_PAGE_SIZE, OPEN_LIBRARY_BASE_URL} from '../../services/apiConfig';
import {mergeUniqueById, workKeyToId} from '../../utils/openLibrary';
import {
  AuthorRef,
  Book,
  BookDetails,
  BooksPage,
  BooksQueryArgs,
  OpenLibraryAuthor,
  OpenLibrarySearchResponse,
  OpenLibrarySubjectResponse,
  OpenLibraryWorkDetails,
} from './types';

function mapSubjectWork(work: OpenLibrarySubjectResponse['works'][number]): Book {
  return {
    id: workKeyToId(work.key),
    title: work.title,
    authors: work.authors?.map(a => a.name) ?? [],
    coverId: work.cover_id,
    firstPublishYear: work.first_publish_year,
    editionCount: work.edition_count,
  };
}

function mapSearchDoc(doc: OpenLibrarySearchResponse['docs'][number]): Book {
  return {
    id: workKeyToId(doc.key),
    title: doc.title,
    authors: doc.author_name ?? [],
    coverId: doc.cover_i,
    firstPublishYear: doc.first_publish_year,
    editionCount: doc.edition_count,
  };
}

async function fetchAuthorNames(authorRefs: AuthorRef[] | undefined): Promise<string[]> {
  if (!authorRefs?.length) {
    return [];
  }
  const names = await Promise.all(
    authorRefs.map(async ref => {
      try {
        const res = await fetch(`${OPEN_LIBRARY_BASE_URL}${ref.author.key}.json`);
        if (!res.ok) {
          return null;
        }
        const data: OpenLibraryAuthor = await res.json();
        return data.name;
      } catch {
        return null;
      }
    }),
  );
  return names.filter((n): n is string => !!n);
}

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({baseUrl: OPEN_LIBRARY_BASE_URL}),
  tagTypes: ['BookDetails'],
  endpoints: builder => ({
    getBooks: builder.query<BooksPage, BooksQueryArgs>({
      query: args => {
        if (args.mode === 'subject') {
          const offset = (args.page - 1) * BOOKS_PAGE_SIZE;
          return `/subjects/${args.subject}.json?limit=${BOOKS_PAGE_SIZE}&offset=${offset}`;
        }
        return `/search.json?q=${encodeURIComponent(args.query)}&page=${args.page}&limit=${BOOKS_PAGE_SIZE}`;
      },
      transformResponse: (
        response: OpenLibrarySubjectResponse | OpenLibrarySearchResponse,
        _meta,
        args: BooksQueryArgs,
      ): BooksPage => {
        if (args.mode === 'subject') {
          const subjectResponse = response as OpenLibrarySubjectResponse;
          const items = subjectResponse.works.map(mapSubjectWork);
          return {
            items,
            page: args.page,
            totalFound: subjectResponse.work_count,
            hasMore: args.page * BOOKS_PAGE_SIZE < subjectResponse.work_count,
          };
        }
        const searchResponse = response as OpenLibrarySearchResponse;
        const items = searchResponse.docs.map(mapSearchDoc);
        return {
          items,
          page: args.page,
          totalFound: searchResponse.numFound,
          hasMore: args.page * BOOKS_PAGE_SIZE < searchResponse.numFound,
        };
      },
      // Cache one growing list per (mode, subject/query) — NOT per page — so
      // that scrolling further just appends into the same cache entry. This
      // is the RTK Query "infinite scroll" pattern.
      serializeQueryArgs: ({queryArgs}) => {
        if (queryArgs.mode === 'subject') {
          return `subject:${queryArgs.subject}`;
        }
        return `search:${queryArgs.query}`;
      },
      merge: (currentCache, newPage) => {
        if (newPage.page === 1) {
          currentCache.items = newPage.items;
        } else {
          currentCache.items = mergeUniqueById(currentCache.items, newPage.items);
        }
        currentCache.page = newPage.page;
        currentCache.totalFound = newPage.totalFound;
        currentCache.hasMore = newPage.hasMore;
      },
      forceRefetch: ({currentArg, previousArg}) => currentArg?.page !== previousArg?.page,
    }),
    getBookDetails: builder.query<BookDetails, string>({
      queryFn: async (id, _api, _extra, baseQuery) => {
        const workResult = await baseQuery(`/works/${id}.json`);
        if (workResult.error) {
          return {error: workResult.error};
        }
        const work = workResult.data as OpenLibraryWorkDetails;
        const authors = await fetchAuthorNames(work.authors);
        const description =
          typeof work.description === 'string' ? work.description : work.description?.value ?? null;

        return {
          data: {
            id,
            title: work.title,
            description,
            subjects: work.subjects ?? [],
            coverId: work.covers?.find(c => c > 0),
            authors,
            firstPublishDate: work.first_publish_date,
          },
        };
      },
      providesTags: (_result, _error, id) => [{type: 'BookDetails', id}],
    }),
  }),
});

export const {useGetBooksQuery, useGetBookDetailsQuery} = booksApi;

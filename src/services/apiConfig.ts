export const DUMMYJSON_BASE_URL = 'https://dummyjson.com';
export const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';
export const OPEN_LIBRARY_COVERS_URL = 'https://covers.openlibrary.org';

export const BOOKS_PAGE_SIZE = 20;
export const DEFAULT_SUBJECT = 'fiction';

// Curated genre list used for the Home browse chips and to tag saved notes
// for filtering — a small fixed set reads better than Open Library's messy
// free-text subject tags. `subject` is the Open Library subject slug used
// for browsing; `keywords` match that genre against a work's raw subjects.
export const GENRES = [
  {label: 'Fiction', subject: 'fiction', keywords: ['fiction']},
  {label: 'Fantasy', subject: 'fantasy', keywords: ['fantasy']},
  {label: 'Mystery', subject: 'mystery', keywords: ['mystery', 'detective']},
  {label: 'Romance', subject: 'romance', keywords: ['romance', 'love stories']},
  {label: 'Sci-Fi', subject: 'science_fiction', keywords: ['science fiction']},
  {label: 'Horror', subject: 'horror', keywords: ['horror']},
  {label: 'Biography', subject: 'biography', keywords: ['biography']},
  {label: 'History', subject: 'history', keywords: ['history']},
  {label: 'Poetry', subject: 'poetry', keywords: ['poetry']},
  {label: 'Young Adult', subject: 'young_adult_fiction', keywords: ['young adult', 'juvenile']},
] as const;

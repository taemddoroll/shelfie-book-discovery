import reducer, {deleteNote, saveNote} from '../libraryNotesSlice';
import {Book} from '../../books/types';

const book1: Book = {id: 'OL1W', title: 'Book One', authors: ['Author A']};
const book2: Book = {id: 'OL2W', title: 'Book Two', authors: ['Author B']};

describe('libraryNotesSlice reducer', () => {
  it('returns the initial empty state', () => {
    const state = reducer(undefined, {type: '@@INIT'});
    expect(state.items).toEqual({});
  });

  it('saves a rating and note for a book', () => {
    const state = reducer({items: {}}, saveNote({book: book1, rating: 4, note: 'Loved it.'}));
    expect(state.items.OL1W).toMatchObject({
      id: 'OL1W',
      title: 'Book One',
      rating: 4,
      note: 'Loved it.',
    });
    expect(typeof state.items.OL1W.updatedAt).toBe('number');
  });

  it('overwrites a previous rating/note for the same book', () => {
    const first = reducer({items: {}}, saveNote({book: book1, rating: 2, note: 'meh'}));
    const second = reducer(first, saveNote({book: book1, rating: 5, note: 'actually great'}));
    expect(second.items.OL1W.rating).toBe(5);
    expect(second.items.OL1W.note).toBe('actually great');
  });

  it('clears the entry when saved with no rating and an empty note', () => {
    const withNote = reducer({items: {}}, saveNote({book: book1, rating: 3, note: 'ok'}));
    const cleared = reducer(withNote, saveNote({book: book1, rating: 0, note: ''}));
    expect(cleared.items.OL1W).toBeUndefined();
  });

  it('keeps other books untouched when saving one', () => {
    const withFirst = reducer({items: {}}, saveNote({book: book1, rating: 3, note: 'ok'}));
    const withSecond = reducer(withFirst, saveNote({book: book2, rating: 5, note: 'great'}));
    expect(withSecond.items.OL1W).toBeDefined();
    expect(withSecond.items.OL2W).toBeDefined();
  });

  it('removes a note on deleteNote', () => {
    const withNote = reducer({items: {}}, saveNote({book: book1, rating: 3, note: 'ok'}));
    const deleted = reducer(withNote, deleteNote('OL1W'));
    expect(deleted.items.OL1W).toBeUndefined();
  });
});

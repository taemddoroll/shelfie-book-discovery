import reducer, {addFavourite, removeFavourite, toggleFavourite} from '../favouritesSlice';
import {Book} from '../../books/types';

const sampleBook: Book = {
  id: 'OL45804W',
  title: 'Fantastic Mr Fox',
  authors: ['Roald Dahl'],
  coverId: 123,
  firstPublishYear: 1970,
};

describe('favouritesSlice reducer', () => {
  it('returns the initial empty state', () => {
    const state = reducer(undefined, {type: '@@INIT'});
    expect(state.items).toEqual({});
  });

  it('adds a book on addFavourite', () => {
    const state = reducer({items: {}}, addFavourite(sampleBook));
    expect(state.items[sampleBook.id]).toMatchObject({
      id: sampleBook.id,
      title: sampleBook.title,
    });
    expect(typeof state.items[sampleBook.id].addedAt).toBe('number');
  });

  it('removes a book on removeFavourite', () => {
    const withBook = reducer({items: {}}, addFavourite(sampleBook));
    const withoutBook = reducer(withBook, removeFavourite(sampleBook.id));
    expect(withoutBook.items[sampleBook.id]).toBeUndefined();
  });

  it('toggleFavourite adds the book when absent', () => {
    const state = reducer({items: {}}, toggleFavourite(sampleBook));
    expect(state.items[sampleBook.id]).toBeDefined();
  });

  it('toggleFavourite removes the book when already present', () => {
    const withBook = reducer({items: {}}, toggleFavourite(sampleBook));
    const toggledAgain = reducer(withBook, toggleFavourite(sampleBook));
    expect(toggledAgain.items[sampleBook.id]).toBeUndefined();
  });
});

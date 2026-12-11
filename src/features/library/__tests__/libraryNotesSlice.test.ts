import reducer, {saveNote} from '../libraryNotesSlice';

describe('libraryNotesSlice reducer', () => {
  it('returns the initial empty state', () => {
    const state = reducer(undefined, {type: '@@INIT'});
    expect(state.items).toEqual({});
  });

  it('saves a rating and note for a book', () => {
    const state = reducer(
      {items: {}},
      saveNote({bookId: 'OL45804W', rating: 4, note: 'Loved the fox.'}),
    );
    expect(state.items.OL45804W).toMatchObject({
      bookId: 'OL45804W',
      rating: 4,
      note: 'Loved the fox.',
    });
    expect(typeof state.items.OL45804W.updatedAt).toBe('number');
  });

  it('overwrites a previous rating/note for the same book', () => {
    const first = reducer({items: {}}, saveNote({bookId: 'OL1W', rating: 2, note: 'meh'}));
    const second = reducer(first, saveNote({bookId: 'OL1W', rating: 5, note: 'actually great'}));
    expect(second.items.OL1W.rating).toBe(5);
    expect(second.items.OL1W.note).toBe('actually great');
  });

  it('clears the entry when saved with no rating and an empty note', () => {
    const withNote = reducer({items: {}}, saveNote({bookId: 'OL1W', rating: 3, note: 'ok'}));
    const cleared = reducer(withNote, saveNote({bookId: 'OL1W', rating: 0, note: ''}));
    expect(cleared.items.OL1W).toBeUndefined();
  });

  it('keeps other books untouched when saving one', () => {
    const withFirst = reducer({items: {}}, saveNote({bookId: 'OL1W', rating: 3, note: 'ok'}));
    const withSecond = reducer(withFirst, saveNote({bookId: 'OL2W', rating: 5, note: 'great'}));
    expect(withSecond.items.OL1W).toBeDefined();
    expect(withSecond.items.OL2W).toBeDefined();
  });
});

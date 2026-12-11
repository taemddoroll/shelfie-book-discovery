import {coverImageUrl, mergeUniqueById, workKeyToId} from '../openLibrary';

describe('workKeyToId', () => {
  it('strips the "/works/" prefix', () => {
    expect(workKeyToId('/works/OL45804W')).toBe('OL45804W');
  });

  it('passes through a bare id unchanged', () => {
    expect(workKeyToId('OL45804W')).toBe('OL45804W');
  });
});

describe('coverImageUrl', () => {
  it('returns null when there is no cover id', () => {
    expect(coverImageUrl(undefined)).toBeNull();
  });

  it('builds a medium-size cover URL by default', () => {
    expect(coverImageUrl(123)).toBe('https://covers.openlibrary.org/b/id/123-M.jpg');
  });

  it('respects the requested size', () => {
    expect(coverImageUrl(123, 'L')).toBe('https://covers.openlibrary.org/b/id/123-L.jpg');
  });
});

describe('mergeUniqueById', () => {
  const a = {id: '1', value: 'a'};
  const b = {id: '2', value: 'b'};
  const bDuplicate = {id: '2', value: 'b-again'};
  const c = {id: '3', value: 'c'};

  it('concatenates lists with no overlap', () => {
    expect(mergeUniqueById([a], [b, c])).toEqual([a, b, c]);
  });

  it('drops incoming items whose id is already present (infinite-scroll page overlap)', () => {
    const result = mergeUniqueById([a, b], [bDuplicate, c]);
    expect(result).toEqual([a, b, c]);
  });

  it('returns a copy, not the original array reference', () => {
    const existing = [a];
    const result = mergeUniqueById(existing, [b]);
    expect(result).not.toBe(existing);
  });
});

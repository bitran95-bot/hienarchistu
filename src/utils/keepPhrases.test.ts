import { describe, expect, it } from 'vitest';
import { keepTogether } from './keepPhrases';

const NB = ' ';

describe('keepTogether', () => {
  it('joins listed compound words with a non-breaking space', () => {
    expect(keepTogether('Nhà trên triền dốc')).toBe(`Nhà trên triền${NB}dốc`);
    expect(keepTogether('Thiết kế kiến trúc & nội thất')).toBe(`Thiết${NB}kế kiến${NB}trúc & nội${NB}thất`);
  });

  it('ignores case and leaves other words alone', () => {
    expect(keepTogether('DỰ ÁN mới')).toBe(`DỰ${NB}ÁN mới`);
    expect(keepTogether('Nhà phố')).toBe('Nhà phố');
  });

  it('does not join inside longer words', () => {
    expect(keepTogether('tiểu dự ánh')).toBe('tiểu dự ánh');
  });
});

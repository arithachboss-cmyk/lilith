import { describe, expect, it } from 'vitest';
import { products, sourceProducts } from '../../src/data/catalog';
import { extractFigures } from '../../src/rules/figures';
import { noteProblems } from '../../src/rules/notes';
import { OUT_OF_SCOPE, scopeProblems } from '../../src/rules/scope';

const line = (text: string) => [{ where: 'te200', text }];
const note = (text: string) => [{ productId: 'te200', text, statedBy: 'Owner', statedOn: '2026-11-14', basis: 'test' }];

describe('words a catalogue line or note may not use (review finding F2)', () => {
  it.each([
    'ราคาเริ่มต้น 9,900 บาท', 'เริ่มต้น 9,900.-', 'ลด 30 เปอร์เซนต์', 'ถูกที่สุดในตลาด', 'ส่งฟรีทั่วประเทศ',
    'มีของพร้อมส่ง', 'มีของ 50 เครื่อง', 'ได้ของใน 3 วัน', 'ส่งภายใน 2 วัน',
    'ประกัน 3 ปี', 'รับประกันศูนย์', 'ใช้งานได้นาน 5 ปี',
    'ขายดีอันดับ 1', 'เบอร์ 1 ในไทย', 'ลูกค้ากว่า 5,000 ราย', 'ผู้แทนจำหน่ายอย่างเป็นทางการ',
  ])('refuses "%s" as a catalogue line and as a note', (text) => {
    expect(scopeProblems(line(text))).toHaveLength(1);
    expect(noteProblems(note(text)).length).toBeGreaterThan(0);
  });

  it('accepts every line the catalogue holds today', () => {
    for (const list of [sourceProducts, products]) {
      expect(scopeProblems(list.flatMap((p) => p.features.map((text) => ({ where: p.id, text }))))).toEqual([]);
    }
  });

  it('is a list of words, and says so: a claim worded outside it passes', () => {
    // Recorded so nobody reads the list as more than it is.
    expect(OUT_OF_SCOPE.test('ทนทานกว่ารุ่นอื่นทุกรุ่น')).toBe(false);
  });
});

describe('units the figure gate now recognises (review finding F2)', () => {
  it.each([
    ['น้ำหนัก 2 กก.', '2 กก.'], ['กันตก 1.8 ม.', '1.8 ม.'], ['หน่วยความจำ 64 GB', '64 GB'], ['RAM 4GB', '4GB'],
    ['จอ 6"', '6"'], ['IP-67', 'IP-67'], ['ความละเอียด ๓๐๐ dpi', '๓๐๐ dpi'], ['อายุการใช้งาน 5 ปี', '5 ปี'],
  ])('reads a figure in "%s"', (text, figure) => {
    expect(extractFigures(text)).toContain(figure);
  });

  it('does not read "4 รายการ" (four items) as a figure', () => {
    expect(extractFigures('แสดง 4 รายการ')).toEqual([]);
  });
});

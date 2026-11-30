/**
 * Words a catalogue line or a note from ACS may not use: price, discount,
 * stock, delivery time, warranty, rank and customer counts. Each of those has
 * its own gate and its own evidence, and none of them is open.
 *
 * This is a list of words. It is not an understanding of what a sentence
 * claims: a claim worded outside the list passes it (review finding F2). It
 * catches the careless line, not the determined one, and the Owner's reading
 * of each new line is still the real check.
 */
export const OUT_OF_SCOPE = new RegExp([
  // price and discount
  '฿', 'บาท', 'THB', 'ราคา', 'ส่วนลด', 'โปรโมชั่น', 'ถูกที่สุด', 'ฟรี', String.raw`ลด\s*[\d๐-๙]`, String.raw`[\d๐-๙][\d๐-๙,]*\s*\.-`,
  // stock and delivery
  'สต็อก', 'พร้อมส่ง', 'มีสินค้า', 'มีของ', 'ส่งภายใน', String.raw`ภายใน\s*[\d๐-๙]`, 'จัดส่ง', 'ได้ของใน', 'in stock', 'ready to ship', 'free shipping',
  // warranty and lifetime
  'ประกัน', 'warranty', 'ใช้งานได้นาน',
  // rank, standing and customer counts
  'ดีที่สุด', 'อันดับ', String.raw`เบอร์\s*[1๑]`, 'ลูกค้ากว่า', 'ผู้แทนจำหน่ายอย่างเป็นทางการ', 'official distributor', 'best[- ]selling',
].join('|'), 'i');

/** Each line that uses a word from the list, with the word. */
export function scopeProblems(lines: ReadonlyArray<{ where: string; text: string }>): string[] {
  const problems: string[] = [];
  for (const { where, text } of lines) {
    const hit = OUT_OF_SCOPE.exec(text);
    if (hit) problems.push(`${where}: "${text}" uses "${hit[0]}", which needs its own evidence and gate`);
  }
  return problems;
}

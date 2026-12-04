/**
 * Từ ghép không được tách xuống dòng (Bảo chọn trên Hiên Site Tuner).
 * Khoảng trắng bên trong mỗi cụm được thay bằng khoảng trắng không ngắt (U+00A0),
 * nên trình duyệt luôn giữ cả cụm trên cùng một dòng.
 */
export const KEEP_PHRASES = [
  'Hiên studio', 'triền dốc', 'kiến trúc', 'nội thất', 'thiết kế', 'dự án', 'hiện trạng',
  'khảo sát', 'sơ bộ', 'hợp đồng', 'phối cảnh', 'kỹ thuật', 'giám sát', 'tác giả', 'bàn giao',
  'thư viện', 'Revit Family', 'Revit Template', 'mộc mạc', 'bình yên', 'không gian', 'ngôi nhà',
  'gia chủ',
];

const NBSP = '\u00a0';
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '[ \\u00a0]+');
// Dài trước để cụm dài thắng cụm ngắn nằm bên trong nó.
const pattern = new RegExp(
  `(?<![\\p{L}\\p{M}])(?:${[...KEEP_PHRASES].sort((a, b) => b.length - a.length).map(escape).join('|')})(?![\\p{L}\\p{M}])`,
  'giu',
);

export function keepTogether(text: string): string {
  return text.replace(pattern, match => match.replace(/ /g, NBSP));
}

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'svg', 'SVG']);

function fixNode(node: Text) {
  const parent = node.parentElement;
  if (!parent || SKIP.has(parent.tagName) || parent.isContentEditable) return;
  const value = node.nodeValue;
  if (!value || value.length < 4 || !value.includes(' ')) return;
  const next = keepTogether(value);
  if (next !== value) node.nodeValue = next;
}

function fixTree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { fixNode(root as Text); return; }
  if (root.nodeType !== Node.ELEMENT_NODE || SKIP.has((root as Element).tagName)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) fixNode(n as Text);
}

/**
 * Áp cho mọi chữ trên trang, kể cả nội dung tải từ CMS về sau.
 * Chỉ sửa nodeValue khi có thay đổi nên không tạo vòng lặp với MutationObserver.
 */
export function startKeepPhrases(root: HTMLElement = document.body) {
  fixTree(root);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') fixNode(record.target as Text);
      else record.addedNodes.forEach(fixTree);
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}

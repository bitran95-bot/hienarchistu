/** @type {import('tailwindcss').Config} */

// Bảng màu "Industry": nền xám lạnh, chữ than chì, nhấn đỏ.
// Ghi đè thang `stone` và `amber` để mọi class cũ (text-stone-500, bg-amber-700…)
// tự chuyển sang tông mới mà không phải sửa từng component.
const neutral = {
  50: '#f5f5f8',
  100: '#ececee',
  200: '#e1e1e4',
  300: '#d4d4d7',
  400: '#98989b',
  500: '#6b6b6e',
  600: '#5d5d60',
  700: '#424244',
  800: '#2b2b2d',
  900: '#1d1f20',
  950: '#141516',
};

// Màu nhấn đỏ #C9373B (Bảo chọn 04/12/2026), thay cho xanh thép trước đây.
const red = {
  50: '#fdf3f3',
  100: '#fbe6e6',
  200: '#f6d0d1',
  300: '#eeabad',
  400: '#e27b7e',
  500: '#d55356',
  600: '#c9373b',
  700: '#a82b2f',
  800: '#8c272a',
  900: '#752528',
  950: '#3f0f11',
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#f2f2f3',
        surface: '#e9e9ea',
        ink: '#1d1f20',
        line: 'rgb(29 31 32 / 0.16)',
        accent: { DEFAULT: '#c9373b', ...red },
        // Màu sáng riêng cho quy trình lớp chồng trang Dịch vụ (Bảo chọn trên bảng chỉnh giao diện)
        process: { DEFAULT: '#c83232', 700: '#962525', 800: '#7c1f1f' },
        stone: neutral,
        amber: red,
      },
      fontFamily: {
        sans: ['Barlow', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        serif: ['"Barlow Condensed"', 'Barlow', 'system-ui', 'sans-serif'],
        heading: ['"Barlow Condensed"', 'Barlow', 'system-ui', 'sans-serif'],
        body: ['Barlow', 'system-ui', 'sans-serif'],
        handwriting: ['"Playwrite DE Grund"', 'cursive'],
      },
      fontSize: {
        label: ['13px', { lineHeight: '1.3', letterSpacing: '0.08em', fontWeight: '600' }],
      },
    },
  },
  plugins: [],
}

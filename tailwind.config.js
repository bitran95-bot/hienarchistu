/** @type {import('tailwindcss').Config} */

// Bảng màu "Industry": nền xám lạnh, chữ than chì, nhấn xanh thép.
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

const steel = {
  50: '#f4f8fc',
  100: '#eef6ff',
  200: '#d6ebff',
  300: '#b5d9fd',
  400: '#94bce3',
  500: '#749dc4',
  600: '#5980a6',
  700: '#416180',
  800: '#2c455d',
  900: '#1d2d3d',
  950: '#141f2a',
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
        accent: { DEFAULT: '#5980a6', ...steel },
        // Màu sáng riêng cho quy trình lớp chồng trang Dịch vụ (Bảo chọn trên bảng chỉnh giao diện)
        process: { DEFAULT: '#c83232', 700: '#962525', 800: '#7c1f1f' },
        stone: neutral,
        amber: steel,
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

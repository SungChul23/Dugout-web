/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './App.tsx', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#020617',
          primary: '#3b82f6',
          accent: '#06b6d4',
          glow: '#8b5cf6',
        },
      },
      fontFamily: {
        // 모든 화면이 같은 글꼴을 쓴다. mono는 숫자 폭만 맞춘다(index.css의 .font-mono)
        sans: ['"Pretendard Variable"', 'sans-serif'],
        mono: ['"Pretendard Variable"', 'sans-serif'],
      },
      fontSize: {
        // 데스크톱은 기본 글씨가 14px이라 작은 글씨가 10px대로 줄어든다. 읽히는 크기를 지킨다
        xs: ['max(0.8125rem, 12px)', { lineHeight: '1.125rem' }],
        sm: ['max(0.9375rem, 14px)', { lineHeight: '1.375rem' }],
      },
      animation: {
        'spin-slow': 'spin 30s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        marquee: 'marquee 20s linear infinite',
        scan: 'scan 3s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'scale-up': 'scaleUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        ring: 'ring 4s ease-in-out infinite',
        shake: 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 1, filter: 'brightness(1)' },
          '50%': { opacity: 0.7, filter: 'brightness(1.5)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        scan: {
          '0%, 100%': { top: '10%' },
          '50%': { top: '90%' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleUp: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        // 4초에 한 번, 앞쪽 1초 동안만 종을 흔든다
        ring: {
          '0%, 26%, 100%': { transform: 'rotate(0deg)' },
          '4%': { transform: 'rotate(22deg)' },
          '8%': { transform: 'rotate(-20deg)' },
          '12%': { transform: 'rotate(16deg)' },
          '16%': { transform: 'rotate(-12deg)' },
          '20%': { transform: 'rotate(7deg)' },
          '23%': { transform: 'rotate(-4deg)' },
        },
        shake: {
          '10%, 90%': { transform: 'translate3d(-1px, 0, 0)' },
          '20%, 80%': { transform: 'translate3d(2px, 0, 0)' },
          '30%, 50%, 70%': { transform: 'translate3d(-4px, 0, 0)' },
          '40%, 60%': { transform: 'translate3d(4px, 0, 0)' },
        },
      },
    },
  },
};

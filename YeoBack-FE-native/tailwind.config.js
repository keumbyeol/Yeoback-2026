
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
  ],

  presets: [
    require('nativewind/preset'),
  ],

  theme: {
    extend: {
      colors: {
        // Main brand colors
        primary: {
          DEFAULT: '#6A9DD2',
          light: '#A8C9E8',
          lighter: '#E8F2FC',
          dark: '#4E83BB',
          deep: '#397FC2',
          deepdark: '#253449',
        },

        // Accent colors
        accent: {
          DEFAULT: '#83B8E6',
          light: '#D9EDFC',
          dark: '#397FC2',
        },

        // Chart colors
        chart: {
          blue: '#428BE8',
          mint: '#35BFA6',
          coral: '#F47F88',
          violet: '#A18BF0',
          yellow: '#F2BD4B',
          sky: '#56B9E8',
          peach: '#F4A477',
          teal: '#45A9B8',
          track: '#EDF2F8',
        },

        // Background colors
        background: {
          DEFAULT: '#F8FAFC',
          white: '#FFFFFF',
          soft: '#F0F5FA',
          blue: '#E8F2FC',
        },

        // Surface colors
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F4F7FB',
          blue: '#EDF5FC',
        },

        // Text colors
        text: {
          DEFAULT: '#253449',
          secondary: '#60748A',
          muted: '#8A9AAB',
          inverse: '#FFFFFF',
        },

        // Border colors
        border: {
          DEFAULT: '#DCE5EE',
          light: '#EAF0F6',
          strong: '#BCCDDD',
          dark: '#253449',
        },

        // Filter option colors
        filterOption: {
          border: '#BBD1F5',
          selectedBg: '#D2E4FF',
          selectedBorder: '#6699E0',
          text: '#3B6FD4',
          caption: '#A8A8A8',
        },

        // Admin dark theme
        admin: {
          background: '#0B1424',
          sidebar: '#101D31',

          surface: '#17263C',
          elevated: '#20324B',
          hover: '#29476B',

          primary: '#79AFFF',
          primaryHover: '#A3C8FF',
          primaryMuted: '#203B5C',

          text: '#F1F5FB',
          secondary: '#C1CDDE',
          muted: '#91A2BB',

          border: '#2A3B53',
          borderStrong: '#405672',

          success: '#57C6A2',
          warning: '#F0C36D',
          error: '#F18C97',
          info: '#79AFFF',
        },

        // Status colors
        success: '#4A9B83',
        warning: '#D6A14C',
        error: '#D66B73',
        info: '#6A9DD2',
      },

      fontFamily: {
        pretendard: ['Pretendard-Regular'],
        'pretendard-thin': ['Pretendard-Thin'],
        'pretendard-extralight': ['Pretendard-ExtraLight'],
        'pretendard-light': ['Pretendard-Light'],
        'pretendard-medium': ['Pretendard-Medium'],
        'pretendard-semibold': ['Pretendard-SemiBold'],
        'pretendard-bold': ['Pretendard-Bold'],

        nanum: ['NanumBrushScript'],
      },

      borderRadius: {
        button: '12px',
        card: '16px',
        modal: '20px',
        panel: '24px',
      },

      spacing: {
        header: '78px',
        sidebar: '313px',
        'admin-sidebar': '240px',
        'admin-header': '68px',
      },

      boxShadow: {
        card: '0 4px 16px rgba(37, 52, 73, 0.06)',
        panel: '0 8px 24px rgba(37, 52, 73, 0.08)',
        floating: '0 12px 32px rgba(37, 52, 73, 0.12)',
      },

      screens: {
        tablet: '768px',
        desktop: '1024px',
        wide: '1440px',
      },
    },
  },

  plugins: [],
};

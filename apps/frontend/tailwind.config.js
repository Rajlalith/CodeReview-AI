module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(0 102 204 / <alpha-value>)',
        'primary-dark': 'rgb(0 82 164 / <alpha-value>)',
      },
    },
  },
  plugins: [],
};

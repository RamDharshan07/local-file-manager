module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/pages/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkish: {
          DEFAULT: '#181824', // main background (60%)
        },
        whitish: {
          DEFAULT: '#f5f6fa', // content/cards (30%)
        },
        purplish: {
          DEFAULT: '#7c3aed', // accent (10%)
        },
      },
    },
  },
  plugins: [],
}; 
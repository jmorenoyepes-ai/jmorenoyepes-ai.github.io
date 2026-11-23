// PostCSS procesa el CSS antes de enviarlo al navegador.
// Aquí solo activamos Tailwind CSS (v4), que convierte clases como "text-verde"
// o "rounded-xl" en CSS real.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;

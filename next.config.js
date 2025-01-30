/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Importante para gerar build estático
  images: {
    unoptimized: true // Necessário para build estático
  }
}

module.exports = nextConfig 
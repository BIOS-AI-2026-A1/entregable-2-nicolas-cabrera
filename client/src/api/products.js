// Cliente HTTP mínimo para la API de productos.
// La URL base viene de VITE_API_URL (ver .env.example); si no está, usa localhost.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Trae la lista de productos desde GET /api/products.
// La API responde { source, count, data }, así que devolvemos data.
export async function fetchProducts() {
  const res = await fetch(`${API_URL}/api/products`);
  if (!res.ok) {
    throw new Error(`Error ${res.status} al obtener los productos`);
  }
  const json = await res.json();
  return json.data;
}

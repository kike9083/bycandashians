/**
 * Generación de imágenes con IA.
 *
 * La API key de Gemini NUNCA se envía al navegador: el cliente llama a un proxy
 * propio (`VITE_AI_PROXY_URL`) que vive en el servidor y es el único que conoce la
 * clave. Si el proxy no está configurado, la función devuelve `null` y la UI
 * muestra el estado "no disponible" en lugar de romperse.
 *
 * Contrato del proxy: POST { prompt: string } -> { image: "data:image/png;base64,..." }
 */

const PROXY_URL: string = (import.meta.env.VITE_AI_PROXY_URL as string | undefined) ?? '';

export const isImageGenerationAvailable = (): boolean => Boolean(PROXY_URL);

export const generatePolleraImage = async (prompt: string): Promise<string | null> => {
  if (!PROXY_URL) {
    console.warn('Generación de imágenes no disponible: falta VITE_AI_PROXY_URL.');
    return null;
  }

  const enhancedPrompt = `
      High quality, photorealistic image of a Panamanian Pollera traditional dress.
      Details: ${prompt}.
      Focus on intricate embroidery, gold jewelry (tembleques), and vibrant colors.
      Professional fashion photography, soft lighting, cultural heritage style.
    `;

  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: enhancedPrompt }),
    });

    if (!response.ok) {
      console.error('El proxy de imágenes respondió', response.status);
      return null;
    }

    const data = (await response.json()) as { image?: string; data?: string };
    const image = data.image ?? data.data ?? null;

    if (!image || !image.startsWith('data:image/')) {
      console.error('El proxy de imágenes devolvió un payload inesperado.');
      return null;
    }

    return image;
  } catch (error) {
    console.error('Error generando imagen:', error);
    return null;
  }
};

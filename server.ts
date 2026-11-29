import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface MapsGroundingChunk {
  maps?: {
    uri?: string;
    title?: string;
    placeId?: string;
    placeAnswerSources?: {
      reviewSnippets?: Array<{
        authorAttribution?: { displayName?: string };
        relativePublishTimeDescription?: string;
        text?: string;
        googleMapsUri?: string;
      }>;
    };
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'brasa-burger-api' });
  });

  app.post('/api/gemini/maps-query', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY no está configurada en el servidor.',
      });
      return;
    }

    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const branchContext =
      typeof req.body?.branchContext === 'string' ? req.body.branchContext.trim().slice(0, 180) : '';

    if (rawPrompt.length < 3 || rawPrompt.length > 400) {
      res.status(400).json({
        error: 'La consulta debe tener entre 3 y 400 caracteres.',
      });
      return;
    }

    const rawLat = Number(req.body?.latitude);
    const rawLng = Number(req.body?.longitude);
    const latitude = Number.isFinite(rawLat) && rawLat >= -90 && rawLat <= 90 ? rawLat : -12.1219;
    const longitude = Number.isFinite(rawLng) && rawLng >= -180 && rawLng <= 180 ? rawLng : -77.0297;

    const fullPrompt = [
      'Eres el asistente de ubicaciones de BRASA BURGER en Lima, Perú. Responde en español claro, directo y útil.',
      branchContext ? `Contexto de sucursal activa: ${branchContext}.` : '',
      `Consulta del cliente: ${rawPrompt}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude,
                longitude,
              },
            },
          },
        },
      });

      const chunks =
        (response.candidates?.[0]?.groundingMetadata?.groundingChunks as
          | MapsGroundingChunk[]
          | undefined) || [];

      const places = chunks
        .filter((chunk) => Boolean(chunk.maps?.uri || chunk.maps?.title))
        .map((chunk) => ({
          title: chunk.maps?.title || 'Ver lugar en Google Maps',
          uri: chunk.maps?.uri || '',
          placeId: chunk.maps?.placeId || '',
          reviewSnippets:
            chunk.maps?.placeAnswerSources?.reviewSnippets?.map((snippet) => ({
              author: snippet.authorAttribution?.displayName || 'Reseña en Google Maps',
              text: snippet.text || '',
              uri: snippet.googleMapsUri || chunk.maps?.uri || '',
            })) || [],
        }));

      res.json({
        text: response.text || 'No se obtuvo respuesta textual para esta ubicación.',
        places,
      });
    } catch (error) {
      const status =
        typeof (error as { status?: number })?.status === 'number'
          ? (error as { status: number }).status
          : 500;
      const message =
        error instanceof Error ? error.message : 'Error al consultar Google Maps Grounding.';
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BRASA BURGER server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

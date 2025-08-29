import { NextApiRequest, NextApiResponse } from 'next';
import microCors from 'micro-cors';

const cors = microCors();

export interface CorsConfig {
  origin?: string | string[];
  methods?: string[];
  allowedHeaders?: string[];
  credentials?: boolean;
}

export function withCors(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
) {
  return cors((req: NextApiRequest, res: NextApiResponse) =>
    req.method === 'OPTIONS' ? res.status(200).end() : handler(req, res),
  );
}

export function createCorsHandler(config?: CorsConfig) {
  const corsOptions = {
    origin: config?.origin || '*',
    methods: config?.methods || ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: config?.allowedHeaders || ['Content-Type', 'Authorization'],
    credentials: config?.credentials || false,
  };

  return (
    handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
  ) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
      if (corsOptions.origin !== '*') {
        const origin = Array.isArray(corsOptions.origin)
          ? corsOptions.origin[0]
          : corsOptions.origin;
        res.setHeader('Access-Control-Allow-Origin', origin);
      } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
      }

      res.setHeader(
        'Access-Control-Allow-Methods',
        corsOptions.methods.join(', '),
      );
      res.setHeader(
        'Access-Control-Allow-Headers',
        corsOptions.allowedHeaders.join(', '),
      );

      if (corsOptions.credentials) {
        res.setHeader('Access-Control-Allow-Credentials', 'true');
      }

      if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
      }

      return handler(req, res);
    };
  };
}

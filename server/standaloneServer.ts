import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { handleWorkloadIntakeRequest } from './workloadIntakeHandler.ts';

const MAX_BODY_BYTES = 32 * 1024;

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });

    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });

    req.on('error', reject);
  });
}

export async function dispatchNodeRequest(
  req: IncomingMessage,
  res: ServerResponse,
  env: Record<string, string | undefined> = process.env
): Promise<boolean> {
  const requestPath = (req.url ?? '').split('?')[0];
  if (requestPath !== '/api/analyze-workload') {
    return false;
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ code: 'BAD_REQUEST', error: 'Method not allowed. Use POST.' }));
    return true;
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        code: 'BAD_REQUEST',
        error: err instanceof Error ? err.message : 'Invalid request payload.',
      })
    );
    return true;
  }

  const result = await handleWorkloadIntakeRequest(parsedBody, env);
  res.statusCode = result.status;
  res.end(JSON.stringify(result.body));
  return true;
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectExecution) {
  const port = Number(process.env.PORT ?? 3001);
  const server = createServer((req, res) => {
    void dispatchNodeRequest(req, res).then((handled) => {
      if (!handled) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Not found' }));
      }
    });
  });

  server.listen(port, () => {
    console.log(`TokenWise API server listening on http://localhost:${port}`);
  });
}

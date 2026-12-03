/**
 * A chat-completions client for the endpoint under test (a trial gezeld's /v1, or the harness's
 * endpoint in front of a frontier CLI). It uses node:http(s) rather than fetch on purpose: undici
 * caps time-to-first-byte at five minutes, and a local model writing a long model routinely takes
 * longer; that hidden deadline cost Gezel six engine turns before it was found. Our own deadline
 * is the only one. The daemon's per-launch certificate arrives through NODE_EXTRA_CA_CERTS.
 */
import http from 'node:http';
import https from 'node:https';

export class EndpointError extends Error {
  /** @param {string} message @param {'infra'|'model'} kind */
  constructor(message, kind = 'infra') {
    super(message);
    this.kind = kind;
  }
}

function post(url, body, { token, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const transport = target.protocol === 'https:' ? https : http;
    const payload = Buffer.from(JSON.stringify(body));
    const request = transport.request(
      target,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'content-length': payload.length,
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
      },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () =>
          resolve({
            status: response.statusCode ?? 0,
            text: Buffer.concat(chunks).toString('utf8'),
          }),
        );
        response.on('error', reject);
      },
    );
    const timer = setTimeout(
      () => request.destroy(new Error(`no reply within ${Math.round(timeoutMs / 1000)} s`)),
      timeoutMs,
    );
    request.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    request.on('close', () => clearTimeout(timer));
    request.end(payload);
  });
}

function get(url, { token, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const transport = target.protocol === 'https:' ? https : http;
    const request = transport.request(
      target,
      { method: 'GET', headers: token ? { authorization: `Bearer ${token}` } : {} },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () =>
          resolve({
            status: response.statusCode ?? 0,
            text: Buffer.concat(chunks).toString('utf8'),
          }),
        );
      },
    );
    request.setTimeout(timeoutMs, () => request.destroy(new Error('timed out')));
    request.on('error', reject);
    request.end();
  });
}

export function openEndpoint({
  endpoint,
  model,
  token = process.env.MESHBENCH_ENDPOINT_TOKEN,
  timeoutMs = 45 * 60_000,
}) {
  const base = endpoint.replace(/\/+$/, '');
  return {
    model,
    /**
     * One completion. Retries once after an endpoint failure; a second one is an
     * {@link EndpointError} of kind `infra`, which the harness never scores.
     * @returns {Promise<{ text: string, finishReason: string, promptTokens: number | null,
     *   completionTokens: number | null, ms: number, reasoningChars: number }>}
     */
    async complete({ messages, seed, maxTokens, responseFormat, reasoningEffort }) {
      const body = {
        model,
        messages,
        stream: false,
        ...(maxTokens ? { max_tokens: maxTokens } : {}),
        ...(seed !== undefined && seed !== null ? { seed } : {}),
        ...(responseFormat ? { response_format: responseFormat } : {}),
        ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
      };
      let lastError = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const started = Date.now();
        try {
          const response = await post(`${base}/chat/completions`, body, { token, timeoutMs });
          if (response.status >= 500 || response.status === 429 || response.status === 0) {
            lastError = new EndpointError(
              `HTTP ${response.status}: ${response.text.slice(0, 400)}`,
            );
          } else if (response.status >= 400) {
            throw new EndpointError(`HTTP ${response.status}: ${response.text.slice(0, 600)}`);
          } else {
            const parsed = JSON.parse(response.text);
            const choice = parsed.choices?.[0] ?? {};
            const content = choice.message?.content;
            const text =
              typeof content === 'string'
                ? content
                : Array.isArray(content)
                  ? content.map((p) => p?.text ?? '').join('')
                  : '';
            const reasoning = choice.message?.reasoning_content ?? choice.message?.reasoning ?? '';
            return {
              text,
              finishReason: ['stop', 'length', 'cancelled', 'error'].includes(choice.finish_reason)
                ? choice.finish_reason
                : 'stop',
              promptTokens: Number.isFinite(parsed.usage?.prompt_tokens)
                ? parsed.usage.prompt_tokens
                : null,
              completionTokens: Number.isFinite(parsed.usage?.completion_tokens)
                ? parsed.usage.completion_tokens
                : null,
              ms: Date.now() - started,
              reasoningChars: typeof reasoning === 'string' ? reasoning.length : 0,
            };
          }
        } catch (error) {
          if (error instanceof EndpointError && !/^HTTP (5\d\d|429|0)/.test(error.message))
            throw error;
          lastError =
            error instanceof EndpointError
              ? error
              : new EndpointError(error instanceof Error ? error.message : String(error));
        }
        await new Promise((ok) => setTimeout(ok, 5_000));
      }
      throw lastError ?? new EndpointError('the endpoint failed');
    },
    /** The context window the endpoint reports for this model, or null. */
    async contextWindow() {
      try {
        const response = await get(`${base}/models`, { token, timeoutMs: 30_000 });
        if (response.status !== 200) return null;
        const data = JSON.parse(response.text).data ?? [];
        const entry = data.find((m) => m.id === model) ?? data[0];
        const value = entry?.context_window ?? entry?.contextWindow ?? entry?.context_length;
        return Number.isFinite(value) ? value : null;
      } catch {
        return null;
      }
    },
  };
}

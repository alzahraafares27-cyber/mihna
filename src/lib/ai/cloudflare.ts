type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type ChatRequest = {
  messages: ChatMessage[];
  temperature?: number;
  max_completion_tokens?: number;
  response_format?: {
    type: "json_object";
  };
};
type ChatResponse = {
  choices: {
    message?: {
      content?: string | null;
    };
  }[];
  errors?: { message?: string }[];
};

const MODEL =
  process.env.CLOUDFLARE_AI_MODEL ||
  "@cf/zai-org/glm-4.7-flash";

async function createCompletion(
  request: ChatRequest
): Promise<ChatResponse> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    throw new Error("Cloudflare AI configuration is missing.");
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: request.messages,
        temperature: request.temperature ?? 0.2,
        max_completion_tokens:
          request.max_completion_tokens ?? 2048,
          response_format: request.response_format,
        chat_template_kwargs: {
          enable_thinking: false,
        },
      }),
      signal: AbortSignal.timeout(60000),
    }
  );

  const raw = await response.text();

  let data: ChatResponse;

  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(
      `Cloudflare AI returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok) {
    const message =
      data.errors?.[0]?.message || `HTTP ${response.status}`;

    throw new Error(`Cloudflare AI error: ${message}`);
  }

  if (!data.choices?.[0]?.message) {
    throw new Error("Cloudflare AI returned no completion.");
  }

  return data;
}

export async function getAI() {
  return {
    chat: {
      completions: {
        create: createCompletion,
      },
    },
  };
}

const API_KEY = process.env.OPENAI_API_KEY!;

if (!API_KEY) {
  throw new Error('OPENAI_API_KEY is not set in environment variables');
}

const API_URL = 'https://api.openai.com/v1/chat/completions';

export const generationConfig = {
  temperature: 0.2,
  max_tokens: 1000,
};

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAIRequest {
  model: string;
  messages: Message[];
  temperature: number;
  max_tokens: number;
  response_format?: { type: 'json_object' };
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

// Use fetch to call OpenAI API
export async function generateContent(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const requestBody: OpenAIRequest = {
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ],
    temperature: generationConfig.temperature,
    max_tokens: generationConfig.max_tokens,
    response_format: { type: 'json_object' },
  };

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(JSON.stringify(errorData));
  }

  const data: OpenAIResponse = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error('No response from OpenAI API');
  }

  return data.choices[0].message.content;
}

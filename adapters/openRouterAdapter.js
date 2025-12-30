class OpenRouterAdapter {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.model = options.model || 'meta-llama/llama-3-8b-instruct:free';
    this.baseUrl = 'https://openrouter.ai/api/v1/chat/completions';
  }

  async generate(prompt) {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(`OpenRouter Error: ${data.error.message}`);
    return data.choices[0].message.content;
  }
}

module.exports = OpenRouterAdapter;
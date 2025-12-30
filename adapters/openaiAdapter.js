class OpenAIAdapter {
  constructor(client, options = {}) {
    this.client = client;
    this.options = options;
  }

  async generate(prompt) {
    const response = await this.client.createChatCompletion({
      model: this.options.model || 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: this.options.maxTokens || 200
    });
    return response.data.choices[0].message.content;
  }
}

module.exports = OpenAIAdapter;
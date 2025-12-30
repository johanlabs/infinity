class Infinity {
  constructor(model, options = {}) {
    this.model = model;
    this.chunkSize = options.chunkSize || 4000;
    this.chunkOverlap = options.chunkOverlap || 200;
    this.maxFinalLength = options.maxFinalLength || 1000;
    this.concurrency = options.concurrency || 3;
    this.prompts = {
      map: options.mapPrompt || "Summarize the following content keeping the main points:\n\n{{content}}",
      reduce: options.reducePrompt || "Merge and refine the following two summaries into a single, cohesive text:\n\nPart 1: {{textA}}\n\nPart 2: {{textB}}"
    };
  }

  chunkText(text) {
    const chunks = [];
    let i = 0;
    while (i < text.length) {
      const end = Math.min(i + this.chunkSize, text.length);
      chunks.push(text.slice(i, end));
      if (end === text.length) break;
      i += (this.chunkSize - this.chunkOverlap);
    }
    return chunks;
  }

  async callModel(prompt) {
    try {
      return await this.model.generate(prompt);
    } catch (error) {
      console.error("Model error, retrying...", error.message);
      return await this.model.generate(prompt);
    }
  }

  async processLevel(items, level = 1) {
    if (items.length === 1) return items[0];

    console.log(`[Level ${level}] Processing ${items.length} chunks...`);
    const nextLevelTasks = [];

    for (let i = 0; i < items.length; i += 2) {
      const left = items[i];
      const right = items[i + 1];

      nextLevelTasks.push(async () => {
        if (!right) return left;
        const prompt = this.prompts.reduce
          .replace("{{textA}}", left)
          .replace("{{textB}}", right);
        return await this.callModel(prompt);
      });
    }

    const results = [];
    for (let i = 0; i < nextLevelTasks.length; i += this.concurrency) {
      const batch = nextLevelTasks.slice(i, i + this.concurrency).map(task => task());
      results.push(...(await Promise.all(batch)));
    }

    return this.processLevel(results, level + 1);
  }

  async summarize(text) {
    if (!text) return "";
    const initialChunks = this.chunkText(text);
    
    console.log(`\n--- Infinity v0.1.1 ---\nStarting with ${initialChunks.length} chunks.`);

    const mappedChunks = [];
    for (let i = 0; i < initialChunks.length; i += this.concurrency) {
      const batch = initialChunks.slice(i, i + this.concurrency).map(chunk => {
        const prompt = this.prompts.map.replace("{{content}}", chunk);
        return this.callModel(prompt);
      });
      mappedChunks.push(...(await Promise.all(batch)));
    }

    let finalSummary = await this.processLevel(mappedChunks);
    return finalSummary.length > this.maxFinalLength 
      ? finalSummary.slice(0, this.maxFinalLength) 
      : finalSummary;
  }
}

module.exports = Infinity;
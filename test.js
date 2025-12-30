const Infinity = require('./index');

const mockModel = {
  async generate(prompt) {
    return `[Sum: ${prompt.substring(0, 15)}...]`;
  }
};

(async () => {
  const summarizer = new Infinity(mockModel, {
    chunkSize: 100,
    concurrency: 2
  });

  const text = "This is a long text used to test the infinity core logic. ".repeat(15);
  const result = await summarizer.summarize(text);
  
  console.log("\nFinal Result:", result);
})();
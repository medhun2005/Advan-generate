const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class ImageGenerationService {
  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY;
    this.apiUrl = 'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell';
  }

  async enhancePrompt(originalPrompt) {
    const enhancedPrompt = `${originalPrompt}, professional photography, high quality, detailed, sharp focus, good lighting, vibrant colors, marketing visual, 8k resolution`;
    return enhancedPrompt;
  }

  async generateImage(prompt) {
    try {
      const enhancedPrompt = await this.enhancePrompt(prompt);

      const response = await axios.post(
        this.apiUrl,
        { inputs: enhancedPrompt },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer',
          timeout: 60000
        }
      );

      const fileName = `generated_${uuidv4()}.png`;
      const filePath = path.join(__dirname, '../generated', fileName);

      await fs.writeFile(filePath, response.data);

      return {
        success: true,
        imageUrl: `/generated/${fileName}`,
        enhancedPrompt: enhancedPrompt
      };
    } catch (error) {
      console.error('Image generation error:', error.message);
      throw new Error(`Failed to generate image: ${error.message}`);
    }
  }

  async generateImageWithRetry(prompt, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await this.generateImage(prompt);
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 2000 * (i + 1)));
      }
    }
  }
}

module.exports = new ImageGenerationService();

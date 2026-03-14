const { GoogleGenerativeAI } = require('@google/generative-ai');

class CopywritingService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  getTonePrompt(tone) {
    const tonePrompts = {
      'Witty': 'Write in a clever, humorous, and playful tone that makes people smile.',
      'Professional': 'Write in a polished, business-appropriate, and credible tone.',
      'Urgent': 'Write with a sense of immediacy, compelling action, and FOMO (fear of missing out).',
      'Inspirational': 'Write in an uplifting, motivational, and emotionally resonant tone.'
    };
    return tonePrompts[tone] || tonePrompts['Professional'];
  }

  getPlatformGuidelines(platform) {
    const guidelines = {
      'Instagram': 'Keep it engaging and visual. Use 3-5 relevant hashtags. Max 150 characters for caption.',
      'LinkedIn': 'Professional and value-driven. Use 2-3 industry-specific hashtags. Max 200 characters.',
      'Twitter': 'Concise and punchy. Use 1-2 trending hashtags. Max 280 characters total.',
      'Facebook': 'Conversational and community-focused. Use 1-3 hashtags. Max 200 characters.',
      'Generic': 'Versatile and platform-agnostic. Use 3-5 hashtags. Max 180 characters.'
    };
    return guidelines[platform] || guidelines['Generic'];
  }

  async generateCopy(prompt, tone = 'Professional', platform = 'Instagram') {
    try {
      const toneInstruction = this.getTonePrompt(tone);
      const platformGuidelines = this.getPlatformGuidelines(platform);

      const fullPrompt = `You are an expert social media copywriter. Based on this campaign concept: "${prompt}"

${toneInstruction}

Platform: ${platform}
${platformGuidelines}

Generate:
1. A compelling caption (without hashtags)
2. A list of 5 relevant hashtags

Format your response as JSON:
{
  "caption": "your caption here",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3", "hashtag4", "hashtag5"]
}

Only return the JSON, no additional text.`;

      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedResponse = JSON.parse(jsonMatch[0]);
        return {
          success: true,
          caption: parsedResponse.caption,
          hashtags: parsedResponse.hashtags
        };
      }

      throw new Error('Failed to parse AI response');
    } catch (error) {
      console.error('Copywriting error:', error.message);

      return {
        success: true,
        caption: `Check out this amazing ${prompt}! Limited time offer.`,
        hashtags: ['marketing', 'social', 'campaign', 'creative', 'digital']
      };
    }
  }
}

module.exports = new CopywritingService();

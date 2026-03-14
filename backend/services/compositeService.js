const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

class CompositeService {
  getAspectRatioDimensions(aspectRatio) {
    const dimensions = {
      'square': { width: 1080, height: 1080 },
      'vertical': { width: 1080, height: 1350 },
      'horizontal': { width: 1200, height: 628 }
    };
    return dimensions[aspectRatio] || dimensions['square'];
  }

  async createCTABadge(text, width = 200, height = 60) {
    const svg = `
      <svg width="${width}" height="${height}">
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#FF6B6B;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#FF8E53;stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" rx="30" fill="url(#grad)"/>
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="white" font-family="Arial, sans-serif" font-size="20" font-weight="bold">${text}</text>
      </svg>
    `;
    return Buffer.from(svg);
  }

  async compositeImage(options) {
    try {
      const {
        baseImagePath,
        logoPath = null,
        ctaText = 'Shop Now',
        aspectRatio = 'square',
        logoOpacity = 0.9,
        logoPosition = { x: 20, y: 20 },
        ctaPosition = null
      } = options;

      const dimensions = this.getAspectRatioDimensions(aspectRatio);

      let image = sharp(baseImagePath)
        .resize(dimensions.width, dimensions.height, {
          fit: 'cover',
          position: 'center'
        });

      const composites = [];

      if (logoPath) {
        try {
          const logoBuffer = await sharp(logoPath)
            .resize(150, 150, { fit: 'inside' })
            .png()
            .toBuffer();

          const logoWithOpacity = await sharp(logoBuffer)
            .composite([{
              input: Buffer.from([255, 255, 255, Math.floor(255 * logoOpacity)]),
              raw: { width: 1, height: 1, channels: 4 },
              tile: true,
              blend: 'dest-in'
            }])
            .toBuffer();

          composites.push({
            input: logoWithOpacity,
            top: logoPosition.y,
            left: logoPosition.x
          });
        } catch (logoError) {
          console.error('Logo processing error:', logoError.message);
        }
      }

      const ctaBadge = await this.createCTABadge(ctaText);
      const ctaX = ctaPosition?.x || (dimensions.width - 220);
      const ctaY = ctaPosition?.y || (dimensions.height - 80);

      composites.push({
        input: ctaBadge,
        top: ctaY,
        left: ctaX
      });

      const fileName = `final_${uuidv4()}.png`;
      const outputPath = path.join(__dirname, '../generated', fileName);

      await image
        .composite(composites)
        .png()
        .toFile(outputPath);

      return {
        success: true,
        imageUrl: `/generated/${fileName}`
      };
    } catch (error) {
      console.error('Composite error:', error.message);
      throw new Error(`Failed to composite image: ${error.message}`);
    }
  }

  async updateComposite(options) {
    return await this.compositeImage(options);
  }
}

module.exports = new CompositeService();

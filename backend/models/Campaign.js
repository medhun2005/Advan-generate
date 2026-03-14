const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  prompt: {
    type: String,
    required: true,
    trim: true
  },
  enhancedPrompt: {
    type: String,
    trim: true
  },
  generatedImageUrl: {
    type: String
  },
  caption: {
    type: String
  },
  hashtags: [{
    type: String
  }],
  tone: {
    type: String,
    enum: ['Witty', 'Professional', 'Urgent', 'Inspirational'],
    default: 'Professional'
  },
  brandLogoUrl: {
    type: String
  },
  ctaText: {
    type: String,
    default: 'Shop Now'
  },
  finalImageUrl: {
    type: String
  },
  platform: {
    type: String,
    enum: ['Instagram', 'LinkedIn', 'Twitter', 'Facebook', 'Generic'],
    default: 'Instagram'
  },
  aspectRatio: {
    type: String,
    enum: ['square', 'vertical', 'horizontal'],
    default: 'square'
  },
  metadata: {
    logoPosition: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 }
    },
    logoSize: {
      width: { type: Number, default: 100 },
      height: { type: Number, default: 100 }
    },
    ctaPosition: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 }
    }
  },
  status: {
    type: String,
    enum: ['generating', 'completed', 'failed'],
    default: 'generating'
  },
  parentCampaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Campaign', campaignSchema);

const Campaign = require('../models/Campaign');
const imageGenerationService = require('../services/imageGenerationService');
const copywritingService = require('../services/copywritingService');
const compositeService = require('../services/compositeService');
const path = require('path');

exports.generateCampaign = async (req, res) => {
  try {
    const {
      prompt,
      tone = 'Professional',
      platform = 'Instagram',
      aspectRatio = 'square',
      ctaText = 'Shop Now'
    } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const campaign = new Campaign({
      prompt,
      tone,
      platform,
      aspectRatio,
      ctaText,
      status: 'generating'
    });

    await campaign.save();

    res.json({
      success: true,
      campaignId: campaign._id,
      message: 'Campaign generation started'
    });

    try {
      const [imageResult, copyResult] = await Promise.all([
        imageGenerationService.generateImageWithRetry(prompt),
        copywritingService.generateCopy(prompt, tone, platform)
      ]);

      campaign.generatedImageUrl = imageResult.imageUrl;
      campaign.enhancedPrompt = imageResult.enhancedPrompt;
      campaign.caption = copyResult.caption;
      campaign.hashtags = copyResult.hashtags;

      const logoPath = req.file ? path.join(__dirname, '../uploads', req.file.filename) : null;
      const baseImagePath = path.join(__dirname, '..', imageResult.imageUrl);

      const compositeResult = await compositeService.compositeImage({
        baseImagePath,
        logoPath,
        ctaText,
        aspectRatio,
        logoOpacity: 0.9
      });

      campaign.finalImageUrl = compositeResult.imageUrl;
      campaign.status = 'completed';

      if (req.file) {
        campaign.brandLogoUrl = `/uploads/${req.file.filename}`;
      }

      await campaign.save();
    } catch (error) {
      campaign.status = 'failed';
      await campaign.save();
      console.error('Campaign generation error:', error);
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({ success: true, campaign });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find()
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, campaigns });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.remixCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { promptModification } = req.body;

    const originalCampaign = await Campaign.findById(id);

    if (!originalCampaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const newPrompt = promptModification || `${originalCampaign.prompt}, variation, different angle`;

    const remixedCampaign = new Campaign({
      prompt: newPrompt,
      tone: originalCampaign.tone,
      platform: originalCampaign.platform,
      aspectRatio: originalCampaign.aspectRatio,
      ctaText: originalCampaign.ctaText,
      brandLogoUrl: originalCampaign.brandLogoUrl,
      parentCampaignId: originalCampaign._id,
      status: 'generating'
    });

    await remixedCampaign.save();

    res.json({
      success: true,
      campaignId: remixedCampaign._id,
      message: 'Remix generation started'
    });

    try {
      const [imageResult, copyResult] = await Promise.all([
        imageGenerationService.generateImageWithRetry(newPrompt),
        copywritingService.generateCopy(newPrompt, remixedCampaign.tone, remixedCampaign.platform)
      ]);

      remixedCampaign.generatedImageUrl = imageResult.imageUrl;
      remixedCampaign.enhancedPrompt = imageResult.enhancedPrompt;
      remixedCampaign.caption = copyResult.caption;
      remixedCampaign.hashtags = copyResult.hashtags;

      const logoPath = originalCampaign.brandLogoUrl
        ? path.join(__dirname, '..', originalCampaign.brandLogoUrl)
        : null;
      const baseImagePath = path.join(__dirname, '..', imageResult.imageUrl);

      const compositeResult = await compositeService.compositeImage({
        baseImagePath,
        logoPath,
        ctaText: remixedCampaign.ctaText,
        aspectRatio: remixedCampaign.aspectRatio,
        logoOpacity: 0.9
      });

      remixedCampaign.finalImageUrl = compositeResult.imageUrl;
      remixedCampaign.status = 'completed';

      await remixedCampaign.save();
    } catch (error) {
      remixedCampaign.status = 'failed';
      await remixedCampaign.save();
      console.error('Remix generation error:', error);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateComposite = async (req, res) => {
  try {
    const { id } = req.params;
    const { logoPosition, ctaPosition, ctaText } = req.body;

    const campaign = await Campaign.findById(id);

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const logoPath = campaign.brandLogoUrl
      ? path.join(__dirname, '..', campaign.brandLogoUrl)
      : null;
    const baseImagePath = path.join(__dirname, '..', campaign.generatedImageUrl);

    const compositeResult = await compositeService.updateComposite({
      baseImagePath,
      logoPath,
      ctaText: ctaText || campaign.ctaText,
      aspectRatio: campaign.aspectRatio,
      logoPosition: logoPosition || campaign.metadata.logoPosition,
      ctaPosition: ctaPosition || campaign.metadata.ctaPosition,
      logoOpacity: 0.9
    });

    campaign.finalImageUrl = compositeResult.imageUrl;

    if (logoPosition) {
      campaign.metadata.logoPosition = logoPosition;
    }
    if (ctaPosition) {
      campaign.metadata.ctaPosition = ctaPosition;
    }
    if (ctaText) {
      campaign.ctaText = ctaText;
    }

    await campaign.save();

    res.json({ success: true, campaign });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findByIdAndDelete(req.params.id);

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({ success: true, message: 'Campaign deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

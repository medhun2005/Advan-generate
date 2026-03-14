import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campaignAPI, getImageUrl } from '../services/api';
import '../styles/CampaignEditor.css';

function CampaignEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [remixing, setRemixing] = useState(false);

  useEffect(() => {
    loadCampaign();
  }, [id]);

  const loadCampaign = async () => {
    try {
      const interval = setInterval(async () => {
        const response = await campaignAPI.getCampaign(id);
        if (response.success) {
          setCampaign(response.campaign);
          if (response.campaign.status === 'completed' || response.campaign.status === 'failed') {
            setLoading(false);
            clearInterval(interval);
          }
        }
      }, 2000);

      return () => clearInterval(interval);
    } catch (err) {
      setError('Failed to load campaign');
      setLoading(false);
    }
  };

  const handleRemix = async () => {
    if (!campaign) return;

    setRemixing(true);
    try {
      const response = await campaignAPI.remixCampaign(campaign._id);
      if (response.success) {
        navigate(`/editor/${response.campaignId}`);
      }
    } catch (err) {
      setError('Failed to remix campaign');
    } finally {
      setRemixing(false);
    }
  };

  const handleDownload = () => {
    if (campaign && campaign.finalImageUrl) {
      const link = document.createElement('a');
      link.href = getImageUrl(campaign.finalImageUrl);
      link.download = `campaign_${campaign._id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading) {
    return (
      <div className="editor-loading">
        <div className="loading-spinner"></div>
        <h2>Generating Your Campaign</h2>
        <p>Creating AI-powered content... This takes about 30-60 seconds</p>
        <div className="progress-steps">
          <div className="progress-step">Generating Image</div>
          <div className="progress-step">Writing Copy</div>
          <div className="progress-step">Compositing Assets</div>
        </div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="editor-error">
        <h2>Error</h2>
        <p>{error || 'Campaign not found'}</p>
        <button onClick={() => navigate('/studio')}>Back to Studio</button>
      </div>
    );
  }

  if (campaign.status === 'failed') {
    return (
      <div className="editor-error">
        <h2>Generation Failed</h2>
        <p>Sorry, we encountered an error generating your campaign. Please try again.</p>
        <button onClick={() => navigate('/studio')}>Back to Studio</button>
      </div>
    );
  }

  return (
    <div className="campaign-editor">
      <div className="editor-header">
        <h1>Your Campaign</h1>
        <div className="editor-actions">
          <button onClick={handleRemix} disabled={remixing} className="remix-button">
            {remixing ? 'Remixing...' : 'Create Remix'}
          </button>
          <button onClick={handleDownload} className="download-button">
            Download
          </button>
        </div>
      </div>

      <div className="editor-content">
        <div className="preview-section">
          <h2>Preview</h2>
          <div className="image-preview">
            {campaign.finalImageUrl && (
              <img
                src={getImageUrl(campaign.finalImageUrl)}
                alt="Generated campaign"
                className="preview-image"
              />
            )}
          </div>
        </div>

        <div className="details-section">
          <h2>Campaign Details</h2>

          <div className="detail-group">
            <h3>Original Prompt</h3>
            <p>{campaign.prompt}</p>
          </div>

          <div className="detail-group">
            <h3>Enhanced Prompt</h3>
            <p className="enhanced-prompt">{campaign.enhancedPrompt}</p>
          </div>

          <div className="detail-group">
            <h3>Caption</h3>
            <p>{campaign.caption}</p>
          </div>

          <div className="detail-group">
            <h3>Hashtags</h3>
            <div className="hashtags">
              {campaign.hashtags.map((tag, index) => (
                <span key={index} className="hashtag">#{tag}</span>
              ))}
            </div>
          </div>

          <div className="detail-group">
            <h3>Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <span className="setting-label">Tone:</span>
                <span className="setting-value">{campaign.tone}</span>
              </div>
              <div className="setting-item">
                <span className="setting-label">Platform:</span>
                <span className="setting-value">{campaign.platform}</span>
              </div>
              <div className="setting-item">
                <span className="setting-label">Aspect Ratio:</span>
                <span className="setting-value">{campaign.aspectRatio}</span>
              </div>
              <div className="setting-item">
                <span className="setting-label">CTA:</span>
                <span className="setting-value">{campaign.ctaText}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CampaignEditor;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI } from '../services/api';
import '../styles/Studio.css';

function Studio() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    prompt: '',
    tone: 'Professional',
    platform: 'Instagram',
    aspectRatio: 'square',
    ctaText: 'Shop Now'
  });
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogo(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.prompt.trim()) {
      setError('Please enter a campaign prompt');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('prompt', formData.prompt);
      formDataToSend.append('tone', formData.tone);
      formDataToSend.append('platform', formData.platform);
      formDataToSend.append('aspectRatio', formData.aspectRatio);
      formDataToSend.append('ctaText', formData.ctaText);

      if (logo) {
        formDataToSend.append('logo', logo);
      }

      const response = await campaignAPI.generateCampaign(formDataToSend);

      if (response.success) {
        navigate(`/editor/${response.campaignId}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to generate campaign');
      setLoading(false);
    }
  };

  return (
    <div className="studio">
      <div className="studio-container">
        <h1 className="studio-title">Create Your Campaign</h1>
        <p className="studio-subtitle">Describe your vision and let AI do the rest</p>

        <form onSubmit={handleSubmit} className="studio-form">
          <div className="form-group">
            <label htmlFor="prompt">Campaign Prompt</label>
            <textarea
              id="prompt"
              name="prompt"
              value={formData.prompt}
              onChange={handleInputChange}
              placeholder="E.g., Eco-friendly coffee cup in a rainy cafe, focused on sustainability"
              rows="4"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tone">Brand Voice</label>
              <select
                id="tone"
                name="tone"
                value={formData.tone}
                onChange={handleInputChange}
              >
                <option value="Professional">Professional</option>
                <option value="Witty">Witty</option>
                <option value="Urgent">Urgent</option>
                <option value="Inspirational">Inspirational</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="platform">Platform</label>
              <select
                id="platform"
                name="platform"
                value={formData.platform}
                onChange={handleInputChange}
              >
                <option value="Instagram">Instagram</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Twitter">Twitter</option>
                <option value="Facebook">Facebook</option>
                <option value="Generic">Generic</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="aspectRatio">Aspect Ratio</label>
              <select
                id="aspectRatio"
                name="aspectRatio"
                value={formData.aspectRatio}
                onChange={handleInputChange}
              >
                <option value="square">Square (1:1)</option>
                <option value="vertical">Vertical (4:5)</option>
                <option value="horizontal">Horizontal (16:9)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ctaText">Call to Action</label>
              <input
                type="text"
                id="ctaText"
                name="ctaText"
                value={formData.ctaText}
                onChange={handleInputChange}
                placeholder="Shop Now"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="logo">Brand Logo (Optional)</label>
            <input
              type="file"
              id="logo"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleLogoChange}
            />
            {logo && <p className="file-name">Selected: {logo.name}</p>}
            }
          </div>

          {error && <div className="error-message">{error}</div>}
          }

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Generating Campaign...' : 'Generate Campaign'}
          </button>
        </form>

        {loading && (
          <div className="loading-info">
            <p>This may take 30-60 seconds. Please wait while we:</p>
            <ul>
              <li>Generate your AI image</li>
              <li>Write compelling copy</li>
              <li>Composite your brand elements</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default Studio;

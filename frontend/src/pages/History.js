import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignAPI, getImageUrl } from '../services/api';
import '../styles/History.css';

function History() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      const response = await campaignAPI.getAllCampaigns();
      if (response.success) {
        setCampaigns(response.campaigns);
      }
    } catch (err) {
      setError('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      try {
        await campaignAPI.deleteCampaign(id);
        setCampaigns(campaigns.filter(c => c._id !== id));
      } catch (err) {
        alert('Failed to delete campaign');
      }
    }
  };

  const handleViewCampaign = (id) => {
    navigate(`/editor/${id}`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="history-loading">
        <div className="loading-spinner"></div>
        <p>Loading campaigns...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="history">
      <div className="history-container">
        <div className="history-header">
          <h1>Campaign History</h1>
          <p>View and manage all your generated campaigns</p>
        </div>

        {campaigns.length === 0 ? (
          <div className="empty-state">
            <h2>No campaigns yet</h2>
            <p>Start creating amazing campaigns in the Studio</p>
            <button onClick={() => navigate('/studio')} className="cta-button">
              Go to Studio
            </button>
          </div>
        ) : (
          <div className="campaigns-grid">
            {campaigns.map((campaign) => (
              <div key={campaign._id} className="campaign-card">
                <div className="campaign-image">
                  {campaign.finalImageUrl ? (
                    <img
                      src={getImageUrl(campaign.finalImageUrl)}
                      alt={campaign.prompt}
                      onClick={() => handleViewCampaign(campaign._id)}
                    />
                  ) : (
                    <div className="no-image">
                      {campaign.status === 'generating' ? 'Generating...' : 'No image'}
                    </div>
                  )}
                  <div className="status-badge" data-status={campaign.status}>
                    {campaign.status}
                  </div>
                </div>

                <div className="campaign-info">
                  <h3 className="campaign-prompt">{campaign.prompt}</h3>

                  <div className="campaign-meta">
                    <span className="meta-item">{campaign.platform}</span>
                    <span className="meta-item">{campaign.tone}</span>
                    <span className="meta-item">{campaign.aspectRatio}</span>
                  </div>

                  <p className="campaign-date">{formatDate(campaign.createdAt)}</p>

                  <div className="campaign-actions">
                    <button
                      onClick={() => handleViewCampaign(campaign._id)}
                      className="action-button view-button"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDelete(campaign._id)}
                      className="action-button delete-button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default History;

import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Home.css';

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Generate Professional Social Media Campaigns in Seconds</h1>
          <p className="hero-description">
            Transform a simple prompt into complete marketing campaigns with AI-powered image generation,
            compelling copywriting, and professional compositing.
          </p>
          <Link to="/studio" className="cta-button">
            Start Creating
          </Link>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Powerful Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>AI Image Generation</h3>
            <p>Create stunning visuals using state-of-the-art AI models from Hugging Face</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✍️</div>
            <h3>Smart Copywriting</h3>
            <p>Generate platform-optimized captions and hashtags with multiple tone options</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Brand Integration</h3>
            <p>Automatically overlay your logo and CTA buttons for professional results</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Multi-Platform</h3>
            <p>Optimize campaigns for Instagram, LinkedIn, Twitter, and Facebook</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔄</div>
            <h3>Remix & Iterate</h3>
            <p>Create variations of successful campaigns with a single click</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Campaign History</h3>
            <p>Track and manage all your generated campaigns in one place</p>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Enter Your Prompt</h3>
            <p>Describe your campaign concept in simple terms</p>
          </div>

          <div className="step">
            <div className="step-number">2</div>
            <h3>Customize Settings</h3>
            <p>Choose platform, tone, aspect ratio, and upload your logo</p>
          </div>

          <div className="step">
            <div className="step-number">3</div>
            <h3>AI Generation</h3>
            <p>Our AI creates the image and writes compelling copy simultaneously</p>
          </div>

          <div className="step">
            <div className="step-number">4</div>
            <h3>Edit & Export</h3>
            <p>Fine-tune positioning and download your ready-to-publish campaign</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Transform Your Marketing?</h2>
        <p>Start generating professional campaigns today</p>
        <Link to="/studio" className="cta-button">
          Get Started Now
        </Link>
      </section>
    </div>
  );
}

export default Home;

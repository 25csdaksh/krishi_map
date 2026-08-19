import React, { useState } from 'react';
import { X, Code, Copy, Check, Terminal, ExternalLink, Globe } from 'lucide-react';
import './IntegrationGuideModal.css';

function IntegrationGuideModal({ isOpen, onClose }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!isOpen) return null;

  const baseUrl = window.location.origin;
  const apiBaseUrl = baseUrl.includes('5173') ? 'http://localhost:5000' : baseUrl;

  const snippets = [
    {
      title: 'Option 1: Web Widget (HTML / JS Embed)',
      description: 'Add this 2-line snippet to any HTML page on your website to render the interactive Soil Advisory widget.',
      code: `<!-- Smart Krishi Widget Container -->
<div id="smart-krishi-widget" data-district="Ahmedabad"></div>

<!-- Include Smart Krishi Pipeline SDK Script -->
<script src="${apiBaseUrl}/embed.js"></script>`
    },
    {
      title: 'Option 2: JavaScript REST API (Fetch / Axios)',
      description: 'Call the automated Soil Advisory pipeline directly from your web application backend or frontend.',
      code: `// POST Request to Soil Advisory Pipeline API
async function getSoilAdvisory(soilData) {
  const response = await fetch('${apiBaseUrl}/api/pipeline/soil-advisory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      districtName: 'Surat',
      nitrogen: 110,
      phosphorus: 40,
      potassium: 150,
      ph: 7.4
    })
  });
  const data = await response.json();
  console.log('Automated Advisory Output:', data);
}
getSoilAdvisory();`
    },
    {
      title: 'Option 3: Full iFrame Embed',
      description: 'Embed the complete Smart Krishi GIS Map directly in your website layout.',
      code: `<iframe 
  src="${baseUrl}" 
  width="100%" 
  height="700px" 
  style="border: none; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);"
  title="Smart Krishi Gujarat Map">
</iframe>`
    }
  ];

  const handleCopy = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-container glass-card integration-modal">
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-badge blue-badge">
              <Globe size={16} /> Website Integration SDK
            </div>
            <h2>Integrate Smart Krishi into Your Website</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p className="integration-intro">
            તમારી પોતાની વેબસાઇટ પર સ્માર્ટ કૃષિની Soil Advisory Pipeline અને GIS મેપ ઇન્ટિગ્રેટ કરવા માટે નીચેની કોઈપણ રીતનો ઉપયોગ કરો:
          </p>

          <div className="snippets-list">
            {snippets.map((snip, index) => (
              <div className="snippet-card" key={index}>
                <div className="snippet-header">
                  <h4>{snip.title}</h4>
                  <button 
                    className="copy-btn" 
                    onClick={() => handleCopy(snip.code, index)}
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check size={14} className="copied-icon" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copy Code
                      </>
                    )}
                  </button>
                </div>
                <p className="snippet-desc">{snip.description}</p>
                <pre className="code-block">
                  <code>{snip.code}</code>
                </pre>
              </div>
            ))}
          </div>

          <div className="ci-cd-info-box">
            <h4><Terminal size={18} /> CI/CD Deployment Pipeline Included</h4>
            <p>
              આ પ્રોજેક્ટમાં <strong>GitHub Actions CI/CD Pipeline</strong> <code>.github/workflows/deploy.yml</code> તૈયાર કરેલ છે. 
              જ્યારે પણ તમે ગિટમાં <code>push</code> કરશો ત્યારે ઓટોમેટિક બિલ્ડ અને ટેસ્ટ રન થઈ જશે.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default IntegrationGuideModal;

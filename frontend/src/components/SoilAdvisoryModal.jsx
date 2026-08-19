import React, { useState } from 'react';
import { X, Cpu, CheckCircle, AlertTriangle, RefreshCw, Layers } from 'lucide-react';
import './SoilAdvisoryModal.css';

function SoilAdvisoryModal({ isOpen, onClose, selectedDistrict }) {
  const [formData, setFormData] = useState({
    districtName: typeof selectedDistrict === 'string' ? selectedDistrict : (selectedDistrict?.name || 'Ahmedabad'),
    nitrogen: 120,
    phosphorus: 45,
    potassium: 160,
    ph: 7.2,
    organicCarbon: 0.55,
    moisture: 35,
    targetCrop: 'Cotton'
  });

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRunPipeline = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/pipeline/soil-advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        setReport(data.data);
      } else {
        setError(data.message || 'Failed to execute soil advisory pipeline.');
      }
    } catch (err) {
      setError('Could not connect to Soil Advisory Pipeline API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-container glass-card">
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-badge">
              <Cpu size={16} /> Automated Pipeline
            </div>
            <h2>Soil Advisory Processing Engine</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <form className="pipeline-form" onSubmit={handleRunPipeline}>
            <div className="form-grid">
              <div className="form-group">
                <label>District Location</label>
                <input
                  type="text"
                  name="districtName"
                  value={formData.districtName}
                  onChange={handleChange}
                  placeholder="e.g. Surat, Amreli"
                  required
                />
              </div>

              <div className="form-group">
                <label>Target Crop</label>
                <input
                  type="text"
                  name="targetCrop"
                  value={formData.targetCrop}
                  onChange={handleChange}
                  placeholder="e.g. Groundnut, Wheat"
                />
              </div>

              <div className="form-group">
                <label>Nitrogen - N (kg/ha)</label>
                <input
                  type="number"
                  name="nitrogen"
                  value={formData.nitrogen}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phosphorus - P (kg/ha)</label>
                <input
                  type="number"
                  name="phosphorus"
                  value={formData.phosphorus}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Potassium - K (kg/ha)</label>
                <input
                  type="number"
                  name="potassium"
                  value={formData.potassium}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>pH Balance (0 - 14)</label>
                <input
                  type="number"
                  step="0.1"
                  name="ph"
                  value={formData.ph}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Organic Carbon (%)</label>
                <input
                  type="number"
                  step="0.05"
                  name="organicCarbon"
                  value={formData.organicCarbon}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Soil Moisture (%)</label>
                <input
                  type="number"
                  name="moisture"
                  value={formData.moisture}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button type="submit" className="run-pipeline-btn" disabled={loading}>
              {loading ? (
                <>
                  <RefreshCw size={16} className="spin" /> Executing Pipeline Algorithm...
                </>
              ) : (
                <>
                  <Cpu size={16} /> Run Automated Pipeline Analysis
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="pipeline-error">
              <AlertTriangle size={18} /> {error}
            </div>
          )}

          {report && (
            <div className="pipeline-results glass-card">
              <div className="results-header">
                <h3>Pipeline Execution Output</h3>
                <span className="execution-id">{report.pipelineExecutionId}</span>
              </div>

              <div className="score-summary-card">
                <div className="score-circle">
                  <span className="score-val">{report.soilHealthScore}</span>
                  <span className="score-max">/100</span>
                </div>
                <div className="score-details">
                  <h4>Soil Health Status Index</h4>
                  <p>
                    N Status: <strong>{report.nutrientAnalysis.nitrogenStatus}</strong> | 
                    P Status: <strong>{report.nutrientAnalysis.phosphorusStatus}</strong> | 
                    K Status: <strong>{report.nutrientAnalysis.potassiumStatus}</strong>
                  </p>
                  <p>pH Profile: <strong>{report.nutrientAnalysis.phClassification}</strong></p>
                </div>
              </div>

              <div className="report-sections">
                <div className="report-block">
                  <h4><Layers size={16} /> Recommended Fertilizer Blends</h4>
                  <ul className="dosage-list">
                    {report.recommendations.fertilizerDosage.map((item, i) => (
                      <li key={i}>
                        <CheckCircle size={14} className="check-icon" />
                        <span><strong>{item.name}:</strong> {item.dose}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="report-block">
                  <h4>🌱 Actionable Agronomist Advice</h4>
                  <ul className="advice-list">
                    {report.recommendations.actionableSteps.map((step, i) => (
                      <li key={i}>&bull; {step}</li>
                    ))}
                  </ul>
                </div>

                <div className="report-block">
                  <h4>🗺️ Regional Context & Crop Match</h4>
                  <p><strong>District Match:</strong> {report.cropAdvisory.districtContext}</p>
                  <p><strong>Best Suited Crops:</strong> {report.cropAdvisory.recommendedCrops.join(', ')}</p>
                  <p><strong>Irrigation Advice:</strong> {report.cropAdvisory.irrigationMethod}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SoilAdvisoryModal;

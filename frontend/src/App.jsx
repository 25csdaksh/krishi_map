import React from 'react';
import MapPage from './pages/MapPage';
import './App.css';

function App() {
  return (
    <div className="app-container">
      {/* Background ambient glows */}
      <div className="glow glow-1"></div>
      <div className="glow glow-2"></div>

      <main className="main-content">
        <MapPage />
        
        <footer className="footer">
          <p>Gujarat Map Project Foundation &bull; Designed & Built with Premium Aesthetics</p>
        </footer>
      </main>
    </div>
  );
}

export default App;

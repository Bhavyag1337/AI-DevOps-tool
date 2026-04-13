import { useState, useEffect, useRef } from 'react';
import { systemBus } from './core/EventBus';
import { Agent, PolicyEnforcer, OpenClaw, ShieldMonitor } from './core/Systems';
import './App.css';

function App() {
  const [isActive, setIsActive] = useState(false);
  const [logs, setLogs] = useState([]);
  const logsRef = useRef([]); // To handle logs in callbacks correctly

  useEffect(() => {
    // 1. Initialize all layers
    const unsubAgent = Agent.initialize();
    const unsubEnforcer = PolicyEnforcer.initialize();
    const unsubExecutor = OpenClaw.initialize();
    const unsubShield = ShieldMonitor.initialize();

    // 2. Main Logger (Shield interface for the UI)
    const unsubLogger = systemBus.subscribe('SHIELD_LOG', (log) => {
      const timestamp = new Date().toLocaleTimeString();
      const fullLog = { ...log, timestamp };

      // Log to browser console with styling
      const styles = {
        ERROR: 'color: #dc3545; font-weight: bold;',
        WARN: 'color: #fd7e14; font-weight: bold;',
        INFO: 'color: #17a2b8;',
        AUDIT: 'color: #ffc107; font-weight: bold;',
        SUCCESS: 'color: #28a745; font-weight: bold;',
        REASONING: 'color: #b197fc; font-style: italic;',
        DIAGNOSTIC: 'color: #ffa94d; font-weight: bold;',
        SECURITY: 'color: #e83e8c; font-weight: bold; background: #eee; padding: 2px;'
      };

      console.log(`%c[${timestamp}] [${log.level}] ${log.message}`, styles[log.level] || '');

      setLogs(prev => [fullLog, ...prev].slice(0, 100));
    });

    return () => {
      unsubAgent();
      unsubEnforcer();
      unsubExecutor();
      unsubShield();
      unsubLogger();
    };
  }, []);

  useEffect(() => {
    let interval;
    if (isActive) {
      interval = setInterval(() => {
        const metrics = ['CPU', 'Memory', 'Latency', 'Error Rate', 'New Load Detected'];
        const services = ['auth-api', 'payment-svc', 'inventory-db', 'frontend-web'];
        
        const metric = metrics[Math.floor(Math.random() * metrics.length)];
        const service = services[Math.floor(Math.random() * services.length)];
        const value = Math.floor(Math.random() * 40) + 60;

        if (metric === 'New Load Detected') {
          systemBus.publish('SHIELD_LOG', { level: 'WARN', message: `ALERT: Sudden traffic spike detected. Infrastructure needs scaling.` });
          systemBus.publish('SYSTEM_ANOMALY', { metric, service: 'cluster-wide', value: 100 });
        }
        else if (value > 85) {
          systemBus.publish('SHIELD_LOG', { 
            level: 'ERROR', 
            message: `CRITICAL: High ${metric} detected on ${service} (${value}%)` 
          });
          
          systemBus.publish('SYSTEM_ANOMALY', { metric, service, value });
        } else {
          systemBus.publish('SHIELD_LOG', { 
            level: 'INFO', 
            message: `System healthy: ${metric} at ${value}% on ${service}.` 
          });
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const toggleSystem = () => {
    setIsActive(!isActive);
    if (!isActive) {
      console.clear();
      console.log('%c[INITIALIZE] Safe Autonomous DevOps AI Agent System Starting...', 'font-size: 16px; font-weight: bold; color: blue;');
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Safe Autonomous DevOps AI Agent System</h1>
        <p className="subtitle">Zero-Trust Model for AI-Driven DevOps Automation</p>
      </header>

      <main>
        <div className="architecture-grid">
          <section className="card shield">
            <h3>1. Shield Layer</h3>
            <p><strong>Observability & Governance:</strong> Observes all events and decisions, creating an immutable audit trail for the team.</p>
          </section>

          <section className="card armor">
            <h3>2. ArmorClaw</h3>
            <p><strong>Policy Engine:</strong> Intercepts agent proposals. Validates actions against strict allowlists before execution.</p>
          </section>

          <section className="card open">
            <h3>3. OpenClaw</h3>
            <p><strong>Execution Engine:</strong> Safely executes approved remediation steps in the production environment.</p>
          </section>
        </div>

        <div className="controls">
          <button
            className={`btn-toggle ${isActive ? 'active' : ''}`}
            onClick={toggleSystem}
          >
            {isActive ? 'Stop System' : 'Start System'}
          </button>
          <p className="info">Logs are streamed to the browser console with detailed context.</p>
        </div>

        <div className="log-viewer">
          <div className="log-header">
            <h2>System Audit Trail (Shield)</h2>
            <span className="badge">{isActive ? 'LIVE' : 'OFFLINE'}</span>
          </div>
          <div className="logs-container">
            {logs.length > 0 ? (
              logs.map((log, index) => (
                <div key={index} className={`log-entry ${log.level.toLowerCase()}`}>
                  <span className="timestamp">{log.timestamp}</span>
                  <span className="level">[{log.level}]</span>
                  <span className="message">{log.message}</span>
                </div>
              ))
            ) : (
              <p className="placeholder">Awaiting system activation...</p>
            )}
          </div>
        </div>
      </main>

      <footer>
        <p>Built with Zero-Trust AI Principles. &copy; 2026</p>
      </footer>
    </div>
  );
}

export default App;

import { systemBus } from './EventBus';

export const Agent = {
  initialize: () => {
    return systemBus.subscribe('SYSTEM_ANOMALY', async (anomaly) => {
      // 1. ANALYSIS PHASE
      systemBus.publish('SHIELD_LOG', { level: 'INFO', message: `Analyzing anomaly on ${anomaly.service}...` });

      let actionName = 'restart_service';
      let payload = { target: anomaly.service };
      let reasoning = "";

      if (anomaly.metric === 'New Load Detected') {
        actionName = 'provision_service';
        const newID = Math.floor(Math.random() * 900) + 100;
        payload = { target: `worker-${newID}`, replicas: 1 };
        reasoning = "Traffic spike detected cluster-wide. Strategic provisioning of a new worker-node is required to maintain system stability and prevent degradation.";
      } 
      else if (anomaly.metric === 'CPU') {
        actionName = 'scale_service';
        payload.replicas = anomaly.value > 95 ? 12 : 5; 
        reasoning = `High CPU usage observed (${anomaly.value}%). Scaling target service to ${payload.replicas} replicas to offload compute pressure.`;
      } else {
        reasoning = `System error detected. Initiating automated service restart for ${anomaly.service} to clear potential process deadlock.`;
      }

      // 2. REASONING PHASE (Shield Logs "Thought Process")
      systemBus.publish('SHIELD_LOG', { level: 'REASONING', message: `[AI THOUGHT] ${reasoning}` });

      // 3. PROPOSAL PHASE
      try {
        systemBus.publish('SHIELD_LOG', { level: 'AUDIT', message: `PROPOSAL: AI Agent requesting ${actionName} on ${payload.target}` });

        const response = await fetch('http://localhost:3001/api/agent/propose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ actionName, payload })
        });

        const result = await response.json();

        if (response.status === 403) {
          systemBus.publish('SHIELD_LOG', { level: 'SECURITY', message: `ARMORCLAW BLOCKED: ${result.reason}` });
          systemBus.publish('SHIELD_LOG', { level: 'DIAGNOSTIC', message: `Governance Violation: Action denied by Policy Enforcement layer (ArmorClaw). Manual intervention may be required if the anomaly persists.` });
        } 
        else if (response.ok) {
          systemBus.publish('SHIELD_LOG', { level: 'SUCCESS', message: `OPENCLAW: ${result.message}` });
        } 
        else {
          systemBus.publish('SHIELD_LOG', { level: 'DIAGNOSTIC', message: `Backend Execution Error: ${result.reason}` });
        }
      } catch (e) {
        // 4. ERROR DIAGNOSIS PHASE
        systemBus.publish('SHIELD_LOG', { level: 'ERROR', message: `Backend connection failure.` });
        systemBus.publish('SHIELD_LOG', { level: 'DIAGNOSTIC', message: `CRITICAL: The DevOps Control Plane (Backend) is currently unreachable. Autonomous remediation is suspended. Please verify the backend service is running on port 3001.` });
      }
    });
  }
};

export const PolicyEnforcer = { initialize: () => () => {} };
export const OpenClaw = { initialize: () => () => {} };
export const ShieldMonitor = { initialize: () => () => {} };

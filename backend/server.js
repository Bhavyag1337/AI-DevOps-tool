import express from 'express';
import { exec } from 'child_process';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(express.json());
app.use(cors());

const STATE_FILE = path.join(process.cwd(), 'cluster-state.json');

const loadState = () => JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
const saveState = (state) => fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

// Initialize state if missing
if (!fs.existsSync(STATE_FILE)) {
  const initialState = {
    services: {
      'auth-api': { replicas: 3, status: 'Running', last_restarted: null },
      'payment-svc': { replicas: 2, status: 'Running', last_restarted: null }
    }
  };
  saveState(initialState);
}

// ==========================================
// 1. ACTUAL ARMORCLAW (Policy Enforcement)
// ==========================================
const ArmorClawPolicy = {
  allowedActions: ['restart_service', 'scale_service', 'provision_service', 'get_system_stats'],
  rules: {
    'provision_service': (payload, currentState) => {
      const serviceCount = Object.keys(currentState.services).length;
      
      // RULE: Max 6 services total in this environment (Cost/Resource Control)
      if (serviceCount >= 6) {
        return { safe: false, reason: "Quota Exceeded: Resource limit reached (Max 6 services)." };
      }
      // RULE: Block suspicious or malformed names
      if (!/^[a-z0-9-]+$/.test(payload.target)) {
        return { safe: false, reason: "Naming Policy: Service names must be lowercase alphanumeric." };
      }
      // RULE: Prevent duplicates
      if (currentState.services[payload.target]) {
        return { safe: false, reason: `Conflict: Service '${payload.target}' already exists.` };
      }
      return { safe: true };
    },
    'scale_service': (payload) => {
      if (payload.replicas > 10) return { safe: false, reason: "Limit: Max 10 replicas allowed." };
      return { safe: true };
    },
    'restart_service': (payload) => {
      if (payload.target === 'auth-api') return { safe: false, reason: "Protected: Cannot restart core auth service." };
      return { safe: true };
    }
  }
};

// ==========================================
// 2. ACTUAL OPENCLAW (Execution Engine)
// ==========================================
async function executeAction(actionName, payload) {
  const state = loadState();

  if (actionName === 'provision_service') {
    // ACTUALLY add a new item to the JSON state
    state.services[payload.target] = {
      replicas: payload.replicas || 1,
      status: 'Provisioning...',
      last_restarted: new Date().toISOString()
    };
    saveState(state);

    // Simulate real infrastructure spin-up time
    setTimeout(() => {
      const s = loadState();
      if (s.services[payload.target]) {
        s.services[payload.target].status = 'Running';
        saveState(s);
      }
    }, 8000);

    return { message: `Successfully provisioned new service: ${payload.target}`, state: state.services[payload.target] };
  }

  if (actionName === 'scale_service') {
    if (!state.services[payload.target]) throw new Error("Service not found.");
    state.services[payload.target].replicas = payload.replicas;
    saveState(state);
    return { message: `Scaled ${payload.target} to ${payload.replicas}.` };
  }

  if (actionName === 'restart_service') {
    if (!state.services[payload.target]) throw new Error("Service not found.");
    state.services[payload.target].status = 'Restarting...';
    saveState(state);
    setTimeout(() => {
      const s = loadState();
      if (s.services[payload.target]) {
        s.services[payload.target].status = 'Running';
        saveState(s);
      }
    }, 4000);
    return { message: `Restart signal sent to ${payload.target}.` };
  }
}

// ==========================================
// 3. API ROUTES
// ==========================================
app.post('/api/agent/propose', async (req, res) => {
  const { actionName, payload } = req.body;
  const currentState = loadState();

  // STEP 1: ArmorClaw Check
  const policyRule = ArmorClawPolicy.rules[actionName];
  const check = policyRule ? policyRule(payload, currentState) : { safe: ArmorClawPolicy.allowedActions.includes(actionName) };

  if (!check.safe) {
    return res.status(403).json({ status: 'BLOCKED', reason: check.reason });
  }

  // STEP 2: OpenClaw Execution
  try {
    const result = await executeAction(actionName, payload);
    res.json({ status: 'EXECUTED', ...result });
  } catch (error) {
    res.status(500).json({ status: 'FAILED', reason: error.message });
  }
});

app.get('/api/cluster/status', (req, res) => res.json(loadState()));

const PORT = 3001;
app.listen(PORT, () => console.log(`Backend running on ${PORT} - Stateful provisioning enabled.`));

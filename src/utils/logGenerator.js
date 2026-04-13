const LOG_TEMPLATES = [
  { level: 'ERROR', message: 'Server CPU at {value}%', min: 90, max: 99 },
  { level: 'WARN', message: 'Database connection timeout in region {region}', regions: ['us-east-1', 'eu-west-1', 'ap-south-1'] },
  { level: 'INFO', message: 'Successfully scaled service {service}', services: ['auth-api', 'payment-gateway', 'inventory-service'] },
  { level: 'ERROR', message: 'Service failure: {service} is unreachable', services: ['auth-api', 'payment-gateway', 'inventory-service'] },
  { level: 'WARN', message: 'High memory usage on node {node}', nodes: ['node-01', 'node-02', 'node-03'] },
  { level: 'INFO', message: 'Shield Layer: Audit trail archived for session {session}', sessions: ['SESS-102', 'SESS-103', 'SESS-104'] },
  { level: 'INFO', message: 'ArmorClaw: Policy check PASSED for action {action}', actions: ['restart_pod', 'scale_up', 'flush_cache'] },
  { level: 'ERROR', message: 'ArmorClaw: Policy check BLOCKED for dangerous action {action}', actions: ['delete_db', 'shutdown_cluster', 'wipe_storage'] },
];

export const generateRandomLog = () => {
  const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
  let message = template.message;

  if (template.message.includes('{value}')) {
    const val = Math.floor(Math.random() * (template.max - template.min + 1)) + template.min;
    message = message.replace('{value}', val);
  }
  if (template.message.includes('{region}')) {
    const reg = template.regions[Math.floor(Math.random() * template.regions.length)];
    message = message.replace('{region}', reg);
  }
  if (template.message.includes('{service}')) {
    const svc = template.services[Math.floor(Math.random() * template.services.length)];
    message = message.replace('{service}', svc);
  }
  if (template.message.includes('{node}')) {
    const nd = template.nodes[Math.floor(Math.random() * template.nodes.length)];
    message = message.replace('{node}', nd);
  }
  if (template.message.includes('{session}')) {
    const sess = template.sessions[Math.floor(Math.random() * template.sessions.length)];
    message = message.replace('{session}', sess);
  }
  if (template.message.includes('{action}')) {
    const act = template.actions[Math.floor(Math.random() * template.actions.length)];
    message = message.replace('{action}', act);
  }

  const timestamp = new Date().toISOString();
  const fullLog = `[${timestamp}] ${template.level}: ${message}`;

  switch (template.level) {
    case 'ERROR':
      console.error(fullLog);
      break;
    case 'WARN':
      console.warn(fullLog);
      break;
    default:
      console.log(fullLog);
  }

  return { timestamp, level: template.level, message, fullLog };
};

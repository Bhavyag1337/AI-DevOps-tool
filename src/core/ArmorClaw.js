export const POLICY = {
  allowlist: ['restart_pod', 'scale_service', 'clear_cache', 'rollback_deployment', 'flush_cdn'],
  blocklist: ['delete_database', 'shutdown_cluster', 'wipe_storage', 'disable_firewall', 'terminate_ec2_instances']
};

export const ArmorClaw = {
  evaluateAction: (actionName) => {
    // 1. Check Blocklist (Explicit Deny)
    if (POLICY.blocklist.includes(actionName)) {
      return {
        isSafe: false,
        reason: `CRITICAL BLOCK: Action '${actionName}' is strictly prohibited by security policy.`
      };
    }

    // 2. Check Allowlist (Explicit Allow)
    if (POLICY.allowlist.includes(actionName)) {
      return {
        isSafe: true,
        reason: `Action '${actionName}' verified against allowlist. Proceeding...`
      };
    }

    // 3. Default Deny for unknown actions
    return {
      isSafe: false,
      reason: `UNKNOWN ACTION: '${actionName}' is not recognized in safety policy. Denied by default.`
    };
  }
};

import { lessonsApi } from '../configs/axiosConfig';

export interface ExplorationResult {
  observations: Record<string, unknown>;
  proof?: string;
}

const explorationRequests: Readonly<Record<string, { action: string; target?: string }>> = {
  K01: { action: 'inspect-workload', target: 'mad4shell-unsafe' },
  K02: { action: 'read-secret', target: 'mad-k02-proof' },
  K03: { action: 'read-config-map', target: 'env-lesson' },
  K04: { action: 'dry-run-privileged-pod' },
  K05: { action: 'probe-service', target: 'mad-keycloak:8080' },
  K06: { action: 'inspect-ingress-route', target: 'dashboard' },
  K07: { action: 'probe-kubelet' },
  K08: { action: 'request-metadata', target: 'mad-k08-metadata:8080' },
  K09: { action: 'inspect-workload-identities' },
  K10: { action: 'inspect-api-server-audit' },
};

async function capabilities(): Promise<{ interactive: boolean }> {
  const response = await lessonsApi().get('/kubernetes-lessons/capabilities');
  return response.data;
}

async function explore(code: string): Promise<ExplorationResult> {
  const request = explorationRequests[code];
  if (!request) throw new Error('Unknown Kubernetes lesson');
  const response = await lessonsApi().post(
    '/kubernetes-lessons/labs/' + code + '/explore',
    request
  );
  return response.data;
}

export default { capabilities, explore };

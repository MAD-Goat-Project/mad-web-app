import { lessonsApi } from '../configs/axiosConfig';

export interface ExplorationResult {
  observations: Record<string, unknown>;
  proof?: string;
}

const explorationRequests: Readonly<
  Record<string, { action: string; target?: string }>
> = {
  K01: { action: 'inspect-workload', target: 'mad4shell-unsafe' },
  K02: { action: 'read-secret', target: 'mad-k02-proof' },
  K03: { action: 'read-config-map', target: 'env-lesson' },
  K05: { action: 'probe-service', target: 'mad-keycloak:8080' },
  K06: { action: 'inspect-ingress-route', target: 'dashboard' },
  K09: { action: 'inspect-workload-identities' },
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

export function hasLiveExploration(code: string): boolean {
  return Object.prototype.hasOwnProperty.call(explorationRequests, code);
}

export default { capabilities, explore };

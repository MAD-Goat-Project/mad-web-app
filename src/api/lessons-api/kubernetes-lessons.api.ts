import { lessonsApi } from '../configs/axiosConfig';

async function capabilities(): Promise<{ interactive: boolean }> {
  const response = await lessonsApi().get('/kubernetes-lessons/capabilities');
  return response.data;
}

export default { capabilities };

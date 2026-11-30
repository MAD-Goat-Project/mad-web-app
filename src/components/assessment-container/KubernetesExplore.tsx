import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import KubernetesLessonsAPI, {
  ExplorationResult,
} from '../../api/lessons-api/kubernetes-lessons.api';

export function KubernetesExplore({ code }: { code: string }) {
  const [result, setResult] = useState<ExplorationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function explore() {
    setLoading(true);
    setError(false);
    setResult(null);
    try {
      setResult(await KubernetesLessonsAPI.explore(code));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6">Explore the live lab</Typography>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Inspect the current cluster condition. The observation does not reveal
        the honeypot flag.
      </Typography>
      <Button variant="outlined" onClick={explore} disabled={loading}>
        {loading ? 'Checking...' : 'Explore'}
      </Button>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          The lab check failed. Verify your session and try again.
        </Alert>
      )}
      {result && (
        <Box
          component="pre"
          sx={{ mt: 2, mb: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
        >
          {JSON.stringify(result, null, 2)}
        </Box>
      )}
    </Paper>
  );
}

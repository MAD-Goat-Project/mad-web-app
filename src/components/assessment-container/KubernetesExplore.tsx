import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import KubernetesLessonsAPI, {
  ExplorationResult,
} from '../../api/lessons-api/kubernetes-lessons.api';

export function KubernetesExplore({
  code,
  onUseProof,
}: {
  code: string;
  onUseProof: (proof: string) => void;
}) {
  const [result, setResult] = useState<ExplorationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function explore() {
    if (loading) return;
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

  const proof = result?.proof;
  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 2, sm: 3 }, minWidth: 0, textAlign: 'start' }}
    >
      <Stack spacing={2} alignItems="flex-start">
        <Typography component="h2" variant="h6">
          Explore the lab
        </Typography>
        <Button
          type="button"
          variant="outlined"
          onClick={explore}
          disabled={loading}
        >
          {loading ? 'Checking lab?' : 'Check lab'}
        </Button>
        <div role="status">
          {error && (
            <Alert severity="error" role="presentation">
              The lab check failed. Verify your session and try again.
            </Alert>
          )}
          {result && (
            <Typography>
              {proof ? 'Signed proof is ready.' : 'Lab observations are ready.'}
            </Typography>
          )}
        </div>
        {proof && (
          <>
            <Box
              component="code"
              sx={{
                alignSelf: 'stretch',
                bgcolor: 'action.hover',
                borderRadius: 1,
                fontFamily: 'monospace',
                lineHeight: 1.5,
                overflowWrap: 'anywhere',
                p: 1.5,
              }}
            >
              {proof}
            </Box>
            <Button type="button" onClick={() => onUseProof(proof)}>
              Use this proof
            </Button>
          </>
        )}
        {result && (
          <Box
            component="details"
            open={!proof}
            sx={{ alignSelf: 'stretch', minWidth: 0 }}
          >
            <Box component="summary" sx={{ cursor: 'pointer' }}>
              Lab observations
            </Box>
            <Box
              component="pre"
              tabIndex={0}
              aria-label="Lab observations as JSON"
              sx={{
                bgcolor: 'action.hover',
                borderRadius: 1,
                fontFamily: 'monospace',
                lineHeight: 1.5,
                overflowX: 'auto',
                p: 1.5,
                mb: 0,
                whiteSpace: 'pre',
              }}
            >
              <code>{JSON.stringify(result.observations, null, 2)}</code>
            </Box>
          </Box>
        )}
      </Stack>
    </Paper>
  );
}

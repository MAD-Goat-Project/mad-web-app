import { Box, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { useQuery } from 'react-query';
import KubernetesLessonsAPI, {
  KubernetesLessonIntent as IIntent,
  StandardReference,
} from '../../api/lessons-api/kubernetes-lessons.api';

function Field({ label, text }: { label: string; text: string }) {
  return (
    <Box>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ lineHeight: 1.6 }}
      >
        {label}
      </Typography>
      <Typography variant="body2">{text}</Typography>
    </Box>
  );
}

function StandardChip({
  reference,
  prefix,
}: {
  reference: StandardReference;
  prefix: string;
}) {
  return (
    <Chip
      size="small"
      variant="outlined"
      color="primary"
      label={`${prefix} ${reference.id}: ${reference.title}`}
      component="a"
      href={reference.url}
      target="_blank"
      rel="noopener noreferrer"
      clickable
      sx={{
        maxWidth: '100%',
        height: 'auto',
        py: 0.5,
        '& .MuiChip-label': { whiteSpace: 'normal' },
      }}
    />
  );
}

export function KubernetesLessonIntent({ code }: { code: string }) {
  const { data } = useQuery<IIntent[]>(
    'kubernetes-lesson-intents',
    KubernetesLessonsAPI.intents,
    { staleTime: Infinity, retry: 1 }
  );

  const intent = data?.find((item) => item.code === code);
  if (!intent) return null;

  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label={`${code} lesson intent`}
      sx={{ p: { xs: 2, sm: 3 }, mb: 3, minWidth: 0, textAlign: 'start' }}
    >
      <Stack spacing={2}>
        <Typography component="h2" variant="h6">
          Lesson intent
        </Typography>
        <Field label="Objective" text={intent.objective} />
        <Field label="Threat" text={intent.threat} />
        <Field label="What to look for" text={intent.signal} />
        <Field label="Expected control" text={intent.expectedControl} />
        <Box>
          <Typography variant="overline" color="text.secondary">
            Standards
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <StandardChip reference={intent.owasp} prefix="OWASP" />
            {intent.cis.map((reference) => (
              <StandardChip
                key={reference.id}
                reference={reference}
                prefix="CIS"
              />
            ))}
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 1 }}
          >
            CIS section numbers refer to the Kubernetes Benchmark. OWASP
            references link to the OWASP Kubernetes Top Ten 2025.{' '}
            <Link
              href="https://www.cisecurity.org/benchmark/kubernetes"
              target="_blank"
              rel="noopener noreferrer"
            >
              CIS Kubernetes Benchmark
            </Link>
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

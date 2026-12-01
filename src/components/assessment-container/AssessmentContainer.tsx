import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  IAssessment,
  IAssessmentType,
} from '../../models/assessment.interface';
import { validateAnswer } from '../../utils/answers.utils';
import ParsedHTML from '../../utils/ParsedHTML';
import { KubernetesExplore } from './KubernetesExplore';
import { Submissions } from './Submissions';

export function AssessmentContainer({
  assessment,
  markAssessment,
  liveLabCode,
  liveLabUnavailable = false,
}: {
  assessment: IAssessment;
  markAssessment: () => void;
  liveLabCode?: string;
  liveLabUnavailable?: boolean;
}) {
  const [answer, setAnswer] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    invalid?: boolean;
    success?: boolean;
  }>();
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const headingId = id + '-heading';
  const goalId = id + '-goal';
  const feedbackId = id + '-feedback';
  const hasSubmission =
    assessment.type === IAssessmentType.QUESTION_ANSWER ||
    assessment.type === IAssessmentType.QUIZ;

  function updateAnswer(value: string[]) {
    setAnswer(value);
    setFeedback(undefined);
  }

  async function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!answer.some((value) => value.trim())) {
      setFeedback({
        invalid: true,
        message:
          assessment.type === IAssessmentType.QUIZ
            ? 'Select at least one answer.'
            : 'Enter an answer before submitting.',
      });
      inputRef.current?.focus();
      return;
    }

    setPending(true);
    setFeedback(undefined);
    try {
      const correct = await validateAnswer(assessment.id, answer);
      if (correct) {
        setFeedback({ success: true, message: 'Correct answer.' });
        markAssessment();
      } else {
        setFeedback({
          invalid: true,
          message:
            'That answer was not accepted. Review the evidence and try again.',
        });
      }
    } catch {
      setFeedback({ message: 'We could not check your answer. Try again.' });
    } finally {
      setPending(false);
    }
  }

  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2, sm: 3 },
          '& pre': {
            bgcolor: 'action.hover',
            p: 1.5,
            borderRadius: 1,
            fontFamily: 'monospace',
            lineHeight: 1.5,
            textAlign: 'start',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          },
        }}
      >
        {hasSubmission && (
          <Typography component="h2" variant="h6">
            Challenge instructions
          </Typography>
        )}
        <Typography component="div" variant="body1">
          {ParsedHTML(assessment.description)}
        </Typography>
      </Paper>

      {liveLabUnavailable && (
        <Alert severity="info" role="note">
          Live checks are unavailable in this deployment. You can still submit a
          personal flag from the defensive review.
        </Alert>
      )}

      {liveLabCode && (
        <KubernetesExplore
          code={liveLabCode}
          onUseProof={(proof) => {
            updateAnswer([proof]);
            inputRef.current?.focus();
          }}
        />
      )}

      {hasSubmission && (
        <Paper
          component="form"
          method="post"
          aria-labelledby={headingId}
          onSubmit={submitAnswer}
          noValidate
          variant="outlined"
          sx={{ p: { xs: 2, sm: 3 } }}
        >
          <Stack spacing={2} alignItems="flex-start">
            <Typography id={headingId} component="h2" variant="h6">
              Submit your answer
            </Typography>
            {assessment.goal && (
              <Box id={goalId}>{ParsedHTML(assessment.goal)}</Box>
            )}
            <Submissions
              assessment={assessment}
              answer={answer}
              setAnswer={updateAnswer}
              inputRef={inputRef}
              inputId={id + '-answer'}
              invalid={feedback?.invalid ?? false}
              describedBy={
                [assessment.goal && goalId, feedback?.invalid && feedbackId]
                  .filter(Boolean)
                  .join(' ') || undefined
              }
            />
            <Button type="submit" variant="contained" disabled={pending}>
              {pending ? 'Checking answer?' : 'Check answer'}
            </Button>
          </Stack>
          <div id={feedbackId} role="status">
            {feedback && (
              <Alert
                sx={{ mt: 2 }}
                role="presentation"
                severity={feedback.success ? 'success' : 'error'}
              >
                {feedback.message}
              </Alert>
            )}
          </div>
        </Paper>
      )}
    </Stack>
  );
}

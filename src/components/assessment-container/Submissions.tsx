import type { Ref } from 'react';
import {
  IAssessment,
  IAssessmentType,
} from '../../models/assessment.interface';
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormLabel,
  FormGroup,
  TextField,
} from '@mui/material';

export function Submissions({
  assessment,
  answer,
  setAnswer,
  inputId,
  inputRef,
  invalid,
  describedBy,
}: {
  assessment: IAssessment;
  answer: string[];
  setAnswer: (answer: string[]) => void;
  inputId: string;
  inputRef: Ref<HTMLInputElement>;
  invalid: boolean;
  describedBy?: string;
}) {
  const handleCheckboxChange = (question: string) => {
    if (answer.includes(question)) {
      setAnswer(answer.filter((ans) => ans !== question));
    } else {
      setAnswer([...answer, question]);
    }
  };

  if (assessment.type === IAssessmentType.QUESTION_ANSWER)
    return (
      <TextField
        id={inputId}
        name="answer"
        label="Answer"
        fullWidth
        required
        error={invalid}
        inputRef={inputRef}
        inputProps={{
          'aria-describedby': describedBy,
          enterKeyHint: 'done',
          autoCapitalize: 'none',
          autoCorrect: 'off',
          spellCheck: false,
        }}
        value={answer[0] ?? ''}
        onChange={(e) => {
          setAnswer([e.target.value]);
        }}
      />
    );

  if (assessment.type === IAssessmentType.QUIZ && assessment.quiz) {
    return (
      <FormControl
        component="fieldset"
        error={invalid}
        aria-describedby={describedBy}
      >
        <FormLabel component="legend">Select your answers</FormLabel>
        <FormGroup>
          {assessment.quiz.map((question, index) => {
            return (
              <FormControlLabel
                key={index}
                control={
                  <Checkbox
                    name="answer"
                    inputRef={index === 0 ? inputRef : undefined}
                  />
                }
                label={question}
                checked={answer.includes(question)}
                onChange={() => handleCheckboxChange(question)}
              />
            );
          })}
        </FormGroup>
      </FormControl>
    );
  }

  return null;
}

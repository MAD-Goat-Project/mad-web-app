import answersApi from '../api/lessons-api/answers.api';
import { IAnswer } from '../models/answer.interface';

export async function validateAnswer(
  assessmentId: number,
  answers: string[]
): Promise<boolean> {
  const answerBody: IAnswer = {
    answers,
  };
  const response = await answersApi.validate(assessmentId, answerBody);
  return response.data.isCorrect;
}

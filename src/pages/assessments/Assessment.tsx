import { Alert, CircularProgress } from '@mui/material';
import * as React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import AssessmentsAPI from '../../api/lessons-api/assessments.api';
import { TabsComponent } from '../../components/tabs/Tabs';
import { IAssessment } from '../../models/assessment.interface';
import keycloak from '../../configurations/keycloak';
import UserAssessmentAPI from '../../api/lessons-api/user-assessment-progress.api';
import KubernetesLessonsAPI from '../../api/lessons-api/kubernetes-lessons.api';

function AssessmentPage() {
  const { lessonId = '', category = '' } = useParams<{ lessonId: string; category: string }>();
  const isKubernetes = category === 'kubernetes';
  const { data: capabilities, error: capabilitiesError } = useQuery(
    ['kubernetes-capabilities'], KubernetesLessonsAPI.capabilities,
    { enabled: isKubernetes }
  );

  // TODO: This join can be done on the API Level with only one request
  // TODO: Also if udefined default to 0
  const {
    data: assessments,
    isLoading,
    error,
    refetch,
  } = useQuery<IAssessment[]>(['assessments', lessonId, capabilities?.interactive], async () => {
    const id: number = parseInt(lessonId) || 0;
    const assessmentArray = await AssessmentsAPI.get(id).then(
      (response) => response.data
    );

    const assessmentPromises = assessmentArray.map(async (assessment) => {
      if (isKubernetes && !capabilities?.interactive) {
        return { ...assessment, status: 0 };
      }
      const response = await UserAssessmentAPI.get(
        keycloak.idTokenParsed?.sub ?? '',
        assessment.id
      );

      if (response.status === 200) {
        return {
          ...assessment,
          status: response.data?.status ?? 0,
        };
      } else {
        return {
          ...assessment,
          status: 0,
        };
      }
    });
    // TODO: Validate that the same user cannot have the same lesson progress twice
    // TODO: One line
    const asssessmentWithProgress = await Promise.all(assessmentPromises);
    return asssessmentWithProgress;
  }, { enabled: !isKubernetes || !!capabilities });

  if (isKubernetes && capabilitiesError) {
    return <Alert severity="error">Unable to load Kubernetes lab capabilities.</Alert>;
  }

  if (isLoading || (isKubernetes && !capabilities)) {
    return (
      <div>
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Alert severity="error">
          Unable to load assessments, please try again later!{' '}
        </Alert>
      </div>
    );
  }

  return <TabsComponent assessments={assessments ?? []} refetch={refetch} kubernetes={isKubernetes} interactive={!!capabilities?.interactive} />;
}

export default function Assessment() {
  return <AssessmentPage />;
}

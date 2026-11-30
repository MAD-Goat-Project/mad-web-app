import LessonCard from '../../components/card/LessonCard';
import { Alert, CircularProgress, Grid, Pagination } from '@mui/material';
import { ChangeEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import CategoriesAPI from '../../api/lessons-api/categories.api';
import LessonsAPI from '../../api/lessons-api/lessons.api';
import { useQuery } from 'react-query';
import keycloak from '../../configurations/keycloak';
import UserProgressAPI from '../../api/lessons-api/user-lesson-progress.api';
import { ILesson } from '../../models/lesson.interface';
import KubernetesLessonsAPI from '../../api/lessons-api/kubernetes-lessons.api';

const pageSize = 3;

function LessonPage() {
  const { category = '' } = useParams<{ category: string }>();
  const isKubernetes = category === 'kubernetes';
  const { data: capabilities, error: capabilitiesError } = useQuery(
    ['kubernetes-capabilities'],
    KubernetesLessonsAPI.capabilities,
    { enabled: isKubernetes }
  );

  const {
    data: lessons,
    isLoading,
    error,
  } = useQuery<ILesson[]>(['lessons', category, capabilities?.interactive], async () => {
    const id: number = await CategoriesAPI.getCategoryId(category).then(
      (response) => {
        return response.data[0].id;
      }
    );
    const lessonArray = await LessonsAPI.get(id).then(
      (response) => response.data
    );
    // TODO: Validate that the same user cannot have the same lesson progress twice

    const lessonPromises = lessonArray.map(async (lesson) => {
      if (isKubernetes && !capabilities?.interactive) {
        return { ...lesson, status: 0 };
      }
      const response = await UserProgressAPI.get(
        keycloak.idTokenParsed?.sub ?? '',
        lesson.id
      );
      if (response.status === 200) {
        return {
          ...lesson,
          status: response.data?.status ?? 0,
        };
      } else {
        return {
          ...lesson,
          status: 0,
        };
      }
    });

    const lessonsWithProgress = await Promise.all(lessonPromises);
    return lessonsWithProgress;
  }, { enabled: !isKubernetes || !!capabilities });

  const [currentPage, setCurrentPage] = useState(1);

  const handleChangePage = (event: ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [category]);

  const startIndex = (currentPage - 1) * pageSize;
  const visibleLessons = lessons?.slice(startIndex, startIndex + pageSize);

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
          Unable to load lessons, please try again later!{' '}
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <Grid container spacing={2} direction="column">
        {visibleLessons?.map((lesson) => (
          <Grid item xs={12} marginBottom={2} key={lesson.id}>
            <LessonCard
              title={lesson.name}
              description={lesson.description}
              lessonId={lesson.id}
              category={category}
              progress={lesson.status ? lesson.status : 0}
              image={lesson.image_src}
              image_alt={lesson.image_alt}
              readOnly={isKubernetes && !capabilities?.interactive}
              kubernetes={isKubernetes}
            />
          </Grid>
        ))}
      </Grid>
      <Pagination
        count={Math.ceil(lessons ? lessons.length / pageSize : 0)}
        page={currentPage}
        onChange={handleChangePage}
      />
    </div>
  );
}

export default function Lesson() {
  return <LessonPage />;
}

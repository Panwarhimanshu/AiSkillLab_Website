import { memo } from 'react';
import { CourseArt } from '@/components/icons/CourseArt';
import type { CourseId } from '@/features/catalogue/courses';
import { Layer } from './materials';

/** Large course artwork. Its size comes from the element around it. */
export const CourseObject = memo(function CourseObject({
  id,
}: {
  id: CourseId;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 400"
      className="course-object size-full overflow-visible"
    >
      <Layer depth={6}>
        <CourseArt id={id} />
      </Layer>
    </svg>
  );
});

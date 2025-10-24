import { adminGetLesson } from '@/app/data/admin/admin-get-lesson'
import React from 'react'
import LessonForm from './_components/LessonForm';


type Params = Promise<{
  courseid: string;
  chapterId: string;
  lessonId: string;
}>


async function lessonIdPage({ params }: { params: Params }) {

  const { lessonId, courseid, chapterId } = await params


  const data = await adminGetLesson(lessonId)

  return (
    <LessonForm courseId={courseid} data={data} chapterId={chapterId} />
  )
}

export default lessonIdPage
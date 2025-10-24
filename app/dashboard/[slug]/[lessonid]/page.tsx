import { getLessonContent } from "@/app/data/course/get-lesson-content"
import { CourseContent } from "./_components/CourseContent"
import { Suspense } from "react"
import { LessonSkeleton } from "./_components/LessonSkeleton"

type Params = Promise<{ lessonid: string }>

export default async function LessonContentPage({ params }: { params: Params }) {
  const { lessonid } = await params
  const data = await getLessonContent(lessonid)

  return (
    <Suspense fallback={<LessonSkeleton />}>
      <LessonContentLoader lessonId={lessonid} />
    </Suspense>
  )
}

async function LessonContentLoader({ lessonId }: { lessonId: string }) {
  const data = await getLessonContent(lessonId)
  return (
    <CourseContent data={data} />
  )
}
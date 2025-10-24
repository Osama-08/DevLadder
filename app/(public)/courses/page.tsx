import { getAllCourses } from "@/app/data/course/get-all-courses"
import { PublicCourseCard, PublicCourseCardSkeleton } from "../_components/PublicCourseCard"
import { Suspense } from "react"

export const dynamic = 'force-dynamic'

export default function PublicCoursesRoute() {
  return (
    <div className="mt-5 ">
      <div className="flex flex-col space-y-2 mb-4 ">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tighter">Explore Courses </h1>
        <p className="text-muted-foreground ">Discover our wide range of courses designed to help you learn and grow.</p>
      </div>
      <Suspense fallback={loadingSkeletonLayout()} >

        <RenderCourses />
      </Suspense>
    </div>
  )
}


async function RenderCourses() {
  const courses = await getAllCourses()

  // console.log("courses", courses);


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {
        courses.map((course) => (
          <PublicCourseCard data={course} key={course.id} />
        ))
      }

    </div>
  )
}


function loadingSkeletonLayout() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" >
      {
        Array.from({ length: 9 }).map((_, index) => (
          <PublicCourseCardSkeleton key={`skeleton-${index}`} />
        ))
      }
    </div>
  )
}


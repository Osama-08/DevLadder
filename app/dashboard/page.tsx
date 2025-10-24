import React from 'react'
import { getAllCourses } from '../data/course/get-all-courses'
import { getUserEnrolledCourses } from '../data/user/get-enrolled-courses'
import RenderEmptyState from '@/components/general/RenderEmptyState'
import { PublicCourseCard } from '../(public)/_components/PublicCourseCard'
import { CourseProgressCard } from './_components/CourseProgressCard'

async function DashboardPage() {
  const [courses, enrolledCourses] = await Promise.all([
    getAllCourses(),
    getUserEnrolledCourses()
  ])

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">Enrolled Courses</h1>
          <p className="text-muted-foreground">
            Here you can find your all enrolled courses
          </p>
        </div>

        {enrolledCourses.length === 0 ? (
          <RenderEmptyState
            title="No Courses purchased yet"
            description="Enroll in a course to get started"
            buttonText="Enroll Now"
            href="/courses"
          />
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            {
              enrolledCourses.map((course) => (
                <CourseProgressCard key={course.Course.id} data={course} />
              ))
            }

          </div>
        )}
      </div>

      <section className='mt-10'>
        <div className="flex flex-col gap-2 mb-5">
          <h1 className="text-3xl font-bold">Available Courses</h1>
          <p className="text-muted-foreground">
            Here you can find all available courses to enroll
          </p>
        </div>
        {
          courses.filter(course => !enrolledCourses.some(({ Course: enrolledCourses }) => enrolledCourses.id === course.id)).length === 0 ? (
            <RenderEmptyState
              title="No Courses available"
              description="You have already enrolled in all available courses"
              buttonText="Browse Courses"
              href="/courses"
            />
          ) : (
            <>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {
                  courses.filter(course => !enrolledCourses.some(({ Course: enrolledCourses }) => enrolledCourses.id === course.id)).map((course) => (
                    <PublicCourseCard data={course} key={course.id} />
                  ))
                }

              </div>
            </>
          )
        }
      </section>

    </>
  )
}

export default DashboardPage

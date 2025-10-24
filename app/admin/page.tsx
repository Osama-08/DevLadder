import { ChartAreaInteractive } from '@/components/admin-dashboard-sidebar/chart-area-interactive'
import { SectionCards } from '@/components/admin-dashboard-sidebar/section-cards'
import React, { Suspense } from 'react'
import { adminGetEnrollmentStats } from '../data/admin/admin-get-enrollments-stats'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { adminGetRecentCourses } from '../data/admin/admin-get-recent-courses'
import RenderEmptyState from '@/components/general/RenderEmptyState'
import AdminCourseCard, { AdminCourseCardSkeleton } from './courses/_components/AdminCourseCard'

async function page() {
  const enrollmentData = await adminGetEnrollmentStats()
  return (
    <>
      <SectionCards />

      <ChartAreaInteractive data={enrollmentData} />

      <div className='space-y-4'>
        <div className='items-center justify-between flex'>
          <h2 className='text-xl font-semibold'>Recent Courses</h2>
          <Link className={buttonVariants({ variant: "outline" })} href={'/admin/courses'}>
            View All Courses
          </Link>

        </div>
        <Suspense fallback={<RenderRecentCoursesSkeletonLayout />}>
          <RenderRecentCourses />
        </Suspense>
      </div>


    </>
  )
}



async function RenderRecentCourses() {
  const data = await adminGetRecentCourses()
  if (data.length === 0) {
    return (
      <RenderEmptyState buttonText='Create New Course' description='you donot have any course. create some to see them here' title='You donot have any courses yet!' href='/admin/courses/create' />
    )
  }
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
      {
        data.map((course) => (
          <AdminCourseCard key={course.id} data={course} />
        ))
      }
    </div>
  )

}



function RenderRecentCoursesSkeletonLayout() {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-6' >

      {
        Array.from({ length: 2 }).map((_, index) => (
          <AdminCourseCardSkeleton key={`course-${index}`} />
        ))
      }

    </div>
  )
}



export default page
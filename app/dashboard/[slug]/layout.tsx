import React from "react";
import { CourseSideBar } from "../_components/CourseSideBar";
import { getCourseSideBarData } from "@/app/data/course/get-course-sidebar-data";

interface IAppProps {
  params: Promise<{ slug: string }>
  children: React.ReactNode
}



export default async function CourseLayout({ children, params }: IAppProps) {
  const { slug } = await params

  const { course } = await getCourseSideBarData(slug)

  return (
    <div className="flex flex-1">
      {/* sideBar */}
      <div className="w-80 border-r border-border shrink-0">
        <CourseSideBar course={course} />
      </div>

      <div className="flex-1 overflow-hidden">
        {children}
      </div>

    </div>
  )
}
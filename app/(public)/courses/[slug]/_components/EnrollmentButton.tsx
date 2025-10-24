'use client'

import { Button } from '@/components/ui/button'
import { tryCatch } from '@/hooks/try-catch'
import React, { useTransition } from 'react'
import { enRollInCourseAction } from '../actions'
import { toast } from 'sonner'

function EnrollmentButton({ courseId }: { courseId: string }) {
  const [pending, startTransition] = useTransition()


  async function onSubmit() {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(enRollInCourseAction(courseId))

      if (error) {
        console.log("Error in creating course page", error);
        toast.error("Failed to create course");
        return;
      }
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      else if (result.status === "success") {
        toast.success(result.message);

      }
    })
  }



  return (
    <Button onClick={onSubmit} disabled={pending} className='w-full'>
      {
        pending ? "Enrolling..." : "Enroll Now"
      }
    </Button>
  )
}

export default EnrollmentButton
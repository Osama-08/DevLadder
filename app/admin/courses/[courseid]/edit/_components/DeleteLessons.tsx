import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { AlertDialogCancel } from '@radix-ui/react-alert-dialog'
import { Trash2 } from 'lucide-react'
import React from 'react'
import { deleteLesson } from '../actions'
import { tryCatch } from '@/hooks/try-catch'
import { toast } from 'sonner'

function DeleteLessons({ lessonId, courseId, chapterId }: { lessonId: string, courseId: string, chapterId: string }) {
  const [open, setOpen] = React.useState(false)
  const [pending, startTransition] = React.useTransition()


  async function onSubmit() {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(deleteLesson({ chapterId, courseId, lessonId }));

      if (error) {
        console.log("Error in creating course page", error);
        toast.error("An unexpected error occured please try again");
      }
      if (result?.status === "error") {
        toast.error(result.message);
      }
      else if (result?.status === "success") {
        toast.success(result.message);
        setOpen(false);
      }
    })
  }




  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant={'ghost'} size={'icon'}>
          <Trash2 className='size-4' />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone. This will premately delete the lesson </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button disabled={pending} onClick={onSubmit}>{pending ? "Deleting..." : "Delete"}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default DeleteLessons
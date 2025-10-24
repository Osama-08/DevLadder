import { Button } from '@/components/ui/button'
import { Dialog, DialogFooter, DialogHeader } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { lessonSchema, LessonSchemaType } from '@/lib/zodSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@radix-ui/react-dialog'
import { Plus } from 'lucide-react'
import React from 'react'
import { useForm } from 'react-hook-form'
import { createLesson } from '../actions'
import { tryCatch } from '@/hooks/try-catch'
import { toast } from 'sonner'

function NewLessonModel({ courseId, chapterId }: { courseId: string, chapterId?: string }) {
  const [open, setOpen] = React.useState(false)
  const [pending, startTransition] = React.useTransition()
  function onOpenChange(open: boolean) {
    if (!open) form.reset();
    setOpen(open)
  }

  async function onSubmit(values: LessonSchemaType) {
    // console.log(values)

    startTransition(async () => {
      const { data: result, error } = await tryCatch(createLesson(values));

      if (error) {
        console.log("Error in creating course page", error);
        toast.error("An unexpected error occured please try again");
        return;
      }
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      else if (result.status === "success") {
        toast.success(result.message);
        form.reset();
        setOpen(false);
      }

    })

  }

  const form = useForm<LessonSchemaType>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      name: "",
      courseId,
      chapterId
    }
  })


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant={"outline"} className='w-full justify-center gap-1'>
          <Plus className="size-4" />
          New Lesson
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>

          <DialogTitle>Create new Lesson</DialogTitle>
          <DialogDescription>What would you like to call this new lesson?</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className='space-y-8'>
            <FormField control={form.control} name='name' render={({ field }) =>
            (<FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Lesson name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>)} />
          </form>
        </Form>
        <DialogFooter>
          <Button type='submit' onClick={form.handleSubmit(onSubmit)} disabled={pending}>
            {
              pending ? "saving..." : "Save change"
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NewLessonModel
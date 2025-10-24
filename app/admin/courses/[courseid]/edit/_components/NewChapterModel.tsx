import { Button } from '@/components/ui/button'
import { Dialog, DialogFooter, DialogHeader } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { chapterSchema, ChapterSchemaType } from '@/lib/zodSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@radix-ui/react-dialog'
import { Plus } from 'lucide-react'
import React from 'react'
import { useForm } from 'react-hook-form'
import { createChapter } from '../actions'
import { tryCatch } from '@/hooks/try-catch'
import { toast } from 'sonner'

function NewChapterModel({ courseId }: { courseId: string }) {
  const [open, setOpen] = React.useState(false)
  const [pending, startTransition] = React.useTransition()
  function onOpenChange(open: boolean) {
    if (!open) form.reset();
    setOpen(open)
  }

  async function onSubmit(values: ChapterSchemaType) {
    // console.log(values)

    startTransition(async () => {
      const { data: result, error } = await tryCatch(createChapter(values));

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

  const form = useForm<ChapterSchemaType>({
    resolver: zodResolver(chapterSchema),
    defaultValues: {
      name: "",
      courseId
    }
  })


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant={"outline"} size={"sm"} className='gap-2'>
          <Plus className="size-4" />
          New Chapter
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>

          <DialogTitle>Create new chapter</DialogTitle>
          <DialogDescription>What would you like to call this new chapter?</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className='space-y-8'>
            <FormField control={form.control} name='name' render={({ field }) =>
            (<FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Chapter name" {...field} />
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

export default NewChapterModel
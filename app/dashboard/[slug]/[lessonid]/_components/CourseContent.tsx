"use client";
import { LessonContentType } from "@/app/data/course/get-lesson-content";
import RenderDescription from "@/components/rich-text-editor/RenderDescription";
import { Button } from "@/components/ui/button";
import { tryCatch } from "@/hooks/try-catch";
import { useConstructUrl } from "@/hooks/use-construct-url";
import { BookIcon, CheckCircle } from "lucide-react";
import { useTransition } from "react";
import { MarkLessonCompleted } from "../actions";
import { toast } from "sonner";
import { useConfetti } from "@/hooks/use-confetti";

interface IAppProps {
  data: LessonContentType
}

export function CourseContent({ data }: IAppProps) {


  function VideoPlayer({ videokey, thumbnailkey }: { videokey: string, thumbnailkey: string }) {

    const videoUrl = useConstructUrl(videokey)
    const thumbnailUrl = useConstructUrl(thumbnailkey)
    // console.log("videoUrl", videoUrl, "vidokey", videokey);

    if (!videoUrl || !videokey) {
      return <div className="aspect-video bg-muted rounded-lg flex items-center flex-col justify-center">
        <BookIcon className="size-16 text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">This lesson doesnot have a video yet!</p>
      </div>
    }


    return (
      <div className="aspect-video bg-black rounded-lg relative overflow-hidden">
        <video src={videoUrl} className="w-full h-full object-cover" controls poster={thumbnailUrl} >
          <source src={videokey} type="video/mp4" />
          <source src={videokey} type="video/webm" />
          <source src={videokey} type="video/ogg" />
          Your browser doesnot support the video tag.
        </video>
      </div>
    )


  }

  const [pending, startTranstion] = useTransition()
  const { handleConfetti } = useConfetti()


  function onSubmit() {


    startTranstion(async () => {
      const { data: result, error } = await tryCatch(MarkLessonCompleted(data.id, data.Chapter.Course.slug));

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
        handleConfetti()

      }
    })

  }



  return (
    <div className="flex flex-col h-full bg-background pl-6">
      <VideoPlayer thumbnailkey={data.thumbnailKey ?? ''} videokey={data.videoKey ?? ''} />
      <div className="py-4 border-b">
        {
          data.lessonProgress.length > 0 ? (<Button variant={'outline'} className="bg-green-500/50 text-green-600" >
            <CheckCircle className="size-4 mr-2 text-green-500" />
            Completed
          </Button>) : (
            <Button variant={'outline'} onClick={onSubmit} disabled={pending}>
              <CheckCircle className="size-4 mr-2 text-green-500" />
              Mark as Complete
            </Button>
          )
        }

      </div>

      <div className="space-y-3 pt-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{data.title}</h1>
        {
          data.description && (<RenderDescription json={JSON.parse(data.description)} />)
        }
      </div>

    </div>
  )

}
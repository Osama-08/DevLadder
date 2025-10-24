"use client"
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tryCatch } from "@/hooks/try-catch";
import Link from "next/link";
import { useTransition } from "react";
import { deleteCourse } from "./actions";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function DeleteCourse() {

  const [pending, startTranstion] = useTransition()
  const { courseid } = useParams<{ courseid: string }>()
  const router = useRouter()


  function onSubmit() {


    startTranstion(async () => {
      const { data, error } = await tryCatch(deleteCourse(courseid))

      if (error) {
        console.log("Error in creating course page", error);
        toast.error("Failed to create course");
        return;
      }
      if (data.status === "error") {
        toast.error(data.message);
        return;
      }
      else if (data.status === "success") {
        toast.success(data.message);
        router.push("/admin/courses")
      }
    })

  }


  return (
    <div className="m-w-xl mx-auto w-full ">
      <Card className="mt-30 p-4">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Are you sure you want to delete Course?</CardTitle>
          <CardDescription>This action cannot be undone</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <Link href={'/admin/courses'} className={buttonVariants({ variant: 'outline' })}>Cancel</Link>
          <Button onClick={onSubmit} disabled={pending} type="submit" variant={'destructive'}>
            {
              pending ? "Deleting..." : "Delete"
            }
          </Button>
        </CardContent>

      </Card>
    </div>
  )

}
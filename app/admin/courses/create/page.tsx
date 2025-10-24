"use client"
import React, { useTransition } from 'react'
import { ArrowLeft, Loader2, PlusIcon, SparkleIcon } from 'lucide-react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { courseLevels, courseSchema, CourseSchemaType, courseStatus } from '@/lib/zodSchema'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { courseCategories } from '@/constants/constants'
import slugify from "slugify"
import { Input } from '@/components/ui/input'
import Uploader from '@/components/file-uploader/Uploader'
import {

  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent, // ✅ import from shadcn/ui
} from '@/components/ui/select'
import { RichTextEditor } from '@/components/rich-text-editor/Editor'
import { tryCatch } from '@/hooks/try-catch'
import { CreateCourse } from './action'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useConfetti } from '@/hooks/use-confetti'

function Page() {
  const form = useForm<CourseSchemaType>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      description: "",
      fileKey: "",
      price: "" as unknown as number,   // 👈 start empty
      duration: "" as unknown as number,
      level: "Beginner",
      category: "DevOps",
      smallDescription: "",
      slug: "",
      status: "Draft",
    }
  })
  const [isPending, startTranstion] = useTransition()
  const router = useRouter()
  const { handleConfetti } = useConfetti()
  function onSubmit(values: CourseSchemaType) {
    // console.log(values)

    startTranstion(async () => {
      const { data, error } = await tryCatch(CreateCourse(values))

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
        handleConfetti()
        form.reset();
        router.push("/admin/courses")
      }








    })

  }

  return (
    <>
      <div className="flex items-center gap-4">
        <Link href="/admin/courses" className={buttonVariants({ variant: 'outline', size: "icon" })}>
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="text-2xl font-bold">Create Courses</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Provide basic information about the course</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form} >
            <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Slug */}
              <div className="flex gap-4 items-end">
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Slug" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  className="w-fit"
                  onClick={() => {
                    const title = form.getValues("title")
                    const slug = slugify(title)
                    form.setValue("slug", slug, { shouldValidate: true })
                  }}
                >
                  Generate Slug <SparkleIcon className="ml-1" size={16} />
                </Button>
              </div>

              {/* Small Description */}
              <FormField
                control={form.control}
                name="smallDescription"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Small Description</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Small description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Detail Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Detail Description</FormLabel>
                    <FormControl>
                      <RichTextEditor field={field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Thumbnail URL */}
              <FormField
                control={form.control}
                name="fileKey"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Thumbnail URL</FormLabel>
                    <FormControl>
                      <Uploader onChange={field.onChange} value={field.value} fileTypeAccepted="image" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Category & Level */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {courseCategories.map((category) => (
                            <SelectItem key={`category-${category}`} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Course Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a course level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {courseLevels.map((course) => (
                            <SelectItem key={`level-${course}`} value={course}>
                              {course}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Duration & Price */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          {...field}
                          value={field.value === 0 ? "" : field.value.toString()}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "") {
                              field.onChange(""); // let it be empty
                            } else if (/^\d+$/.test(val)) {
                              field.onChange(Number(val)); // only numbers
                            }
                          }}
                          placeholder="Enter price"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (hours)</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          {...field}
                          value={field.value === 0 ? "" : field.value.toString()}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "") {
                              field.onChange("");
                            } else if (/^\d+$/.test(val)) {
                              field.onChange(Number(val));
                            }
                          }}
                          placeholder="Enter duration"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

              </div>

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a course status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courseStatus.map((status) => (
                          <SelectItem key={`status-${status}`} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={isPending}>
                {
                  isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Create Course
                      <PlusIcon className="ml-1" size={16} />

                    </>
                  )
                }
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  )
}

export default Page

'use client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DndContext, DragEndEvent, DraggableSyntheticListeners, KeyboardSensor, PointerSensor, rectIntersection, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import React, { useEffect } from 'react'
import { CSS } from '@dnd-kit/utilities'
import { AdminCourse } from '@/app/data/admin/admin-get-course'
import { cn } from '@/lib/utils'
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronRight, FileText, GripVertical } from 'lucide-react'
import { CollapsibleContent } from '@radix-ui/react-collapsible'
import Link from 'next/link'
import { toast } from 'sonner'
import { reOrderChapters, reOrderLesson } from '../actions'
import NewChapterModel from './NewChapterModel'
import NewLessonModel from './NewLessonModel'
import DeleteLessons from './DeleteLessons'
import DeleteChapter from './DeleteChapter'

interface IAppProps {
  data: AdminCourse
}

interface SortableItemProps {
  id: string;
  children: (listeners: DraggableSyntheticListeners) => React.ReactNode
  className?: string
  data?: {
    type: 'chapter' | 'lesson'
    chapterId?: string
  }
}

export default function CourseStructure({ data }: IAppProps) {
  const initialItems = data.chapters.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    order: chapter.position,
    isOpen: true,
    lessons: chapter.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      order: lesson.position
    }))
  })) || []

  const [items, setItems] = React.useState(initialItems)

  useEffect(() => {
    setItems((prev) => {
      const updatedItems = data.chapters.map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        order: chapter.position,
        isOpen: prev.find((item) => item.id === chapter.id)?.isOpen || true,
        lessons: chapter.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          order: lesson.position
        }))
      })) || []
      return updatedItems
    })
  }, [data])

  function SortableItem({ children, id, className, data }: SortableItemProps) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging
    } = useSortable({ id: id, data: data })

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    }

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={cn("touch-none", className || "", isDragging ? "z-10" : "")}
      >
        {children(listeners)}
      </div>
    )
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const activeId = active.id
    const overId = over.id
    const activeType = active.data.current?.type as "chapter" | "lesson"
    const overType = over.data.current?.type as "chapter" | "lesson"
    const courseId = data.id

    if (activeType === "chapter") {
      let targetChapterId = null
      if (overType === "chapter") targetChapterId = overId
      else if (overType === "lesson") targetChapterId = over.data.current?.chapterId ?? null

      if (!targetChapterId) {
        toast.error("could not determine target chapter")
        return
      }

      const oldIndex = items.findIndex((item) => item.id === activeId)
      const newIndex = items.findIndex((item) => item.id === targetChapterId)
      if (oldIndex === -1 || newIndex === -1) return

      const reOrdedLocalChapters = arrayMove(items, oldIndex, newIndex)
      const reOrdedChaptersForState = reOrdedLocalChapters.map((chapter, index) => ({
        ...chapter,
        order: index + 1
      }))

      const previousItems = [...items]
      setItems(reOrdedChaptersForState)

      if (courseId) {
        const chaptersToUpdate = reOrdedChaptersForState.map((chapter) => ({
          id: chapter.id,
          position: chapter.order
        }))

        const reOrderPromise = reOrderChapters(courseId, chaptersToUpdate)
        toast.promise(reOrderPromise, {
          loading: "Reordering chapters",
          success: (result) => {
            if (result.status === "success") return result.message
            throw new Error(result.message)
          },
          error: (error) => {
            setItems(previousItems)
            return error.message || "Error reordering chapters"
          }
        })
      }
    }

    if (activeType === "lesson" && overType === "lesson") {
      const overChapterId = over.data.current?.chapterId ?? null
      const activeChapterId = active.data.current?.chapterId ?? null
      if (!activeChapterId || overChapterId !== activeChapterId) {
        toast.error("lesson must be in the same chapter")
        return
      }

      const activeChapterIndex = items.findIndex((item) => item.id === activeChapterId)
      if (activeChapterIndex === -1) return

      const chapterToUpdate = items[activeChapterIndex]
      const oldIndex = chapterToUpdate.lessons.findIndex((lesson) => lesson.id === activeId)
      const newIndex = chapterToUpdate.lessons.findIndex((lesson) => lesson.id === overId)
      if (oldIndex === -1 || newIndex === -1) return

      const reOrdedLessons = arrayMove(chapterToUpdate.lessons, oldIndex, newIndex)
      const reOrdedLessonsForState = reOrdedLessons.map((lesson, index) => ({
        ...lesson,
        order: index + 1
      }))

      const newItems = [...items]
      newItems[activeChapterIndex] = { ...chapterToUpdate, lessons: reOrdedLessonsForState }

      const previousItems = [...items]
      setItems(newItems)

      if (courseId) {
        const lessonToUpdate = reOrdedLessonsForState.map((lesson) => ({
          id: lesson.id,
          position: lesson.order
        }))

        const reOrdedLessonPromise = () => reOrderLesson(activeChapterId, lessonToUpdate, courseId)
        toast.promise(reOrdedLessonPromise(), {
          loading: "Reordering lessons",
          success: (result) => {
            if (result.status === "success") return result.message
            throw new Error(result.message)
          },
          error: (error) => {
            setItems(previousItems)
            return error.message
          }
        })
      }
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleOpenChange(id: string) {
    setItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, isOpen: !item.isOpen } : item
      )
    )
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={rectIntersection}>
      <Card>
        <CardHeader className='flex flex-row items-center justify-between border-b border-border'>
          <CardTitle>Chapters</CardTitle>
          <NewChapterModel courseId={data.id} />
        </CardHeader>
        <CardContent className='space-y-8'>
          <SortableContext strategy={verticalListSortingStrategy} items={items}>
            {items.map((item) => (
              <SortableItem data={{ type: "chapter" }} key={item.id} id={item.id}>
                {(listeners) => (
                  <Card>
                    <Collapsible open={item.isOpen} onOpenChange={() => handleOpenChange(item.id)}>
                      <div className='flex items-center justify-between p-3 border-b border-border'>
                        <div className='flex items-center gap-2'>
                          <Button type='button' variant={"ghost"} size={"icon"} {...listeners}>
                            <GripVertical className='size-4' />
                          </Button>
                          <CollapsibleTrigger asChild>
                            <Button size={"icon"} variant={"ghost"} type='button' className='flex items-center'>
                              {item.isOpen ? <ChevronDown className='size-4' /> : <ChevronRight className=' size-4' />}
                            </Button>
                          </CollapsibleTrigger>
                          <p className='cursor-pointer hover:text-primary pl-2'>{item.title}</p>
                        </div>
                        <DeleteChapter chapterId={item.id} courseId={data.id} />
                      </div>
                      <CollapsibleContent>
                        <div className='p-1'>
                          <SortableContext items={item.lessons.map((lesson) => lesson.id)} strategy={verticalListSortingStrategy}>
                            {item.lessons.map((lesson) => (
                              <SortableItem data={{ type: "lesson", chapterId: item.id }} key={lesson.id} id={lesson.id}>
                                {(listeners) => (
                                  <div className='flex items-center justify-between p-2 hover:bg-accent rounded-sm'>
                                    <div className='flex items-center gap-2'>
                                      {/* Drag handle only here */}
                                      <Button type='button' variant={"ghost"} size={"icon"} {...listeners}>
                                        <GripVertical className='size-4' />
                                      </Button>
                                      <FileText className='size-4' />
                                      {/* Clickable link works now */}
                                      <Link href={`/admin/courses/${data.id}/${item.id}/${lesson.id}`}>
                                        {lesson.title}
                                      </Link>
                                    </div>
                                    <DeleteLessons lessonId={lesson.id} courseId={data.id} chapterId={item.id} />
                                  </div>
                                )}
                              </SortableItem>
                            ))}
                          </SortableContext>

                          <div className='p-2'>
                            <NewLessonModel courseId={data.id} chapterId={item.id} />
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                )}
              </SortableItem>
            ))}
          </SortableContext>
        </CardContent>
      </Card>
    </DndContext>
  )
}

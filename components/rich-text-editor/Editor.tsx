"use client"

import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { EditorContent } from "@tiptap/react"
import MenuBar from './Menubar'
import TextAlign from "@tiptap/extension-text-align"
import { CourseSchemaType, LessonSchemaType } from "@/lib/zodSchema"
import { ControllerRenderProps } from "react-hook-form"

type RichTextEditorProps =
  | ControllerRenderProps<CourseSchemaType, "description">
  | ControllerRenderProps<LessonSchemaType, "description">;





export function RichTextEditor({ field }: { field: RichTextEditorProps }) {

  const editor = useEditor(
    {
      extensions: [
        StarterKit,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
      ],
      editorProps: {
        attributes: {
          class: "min-h-[300px] p-4 focus:outline-none prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert !w-full !max-w-none",
        },

      },
      immediatelyRender: false,
      onUpdate: ({ editor }) => {
        field.onChange(JSON.stringify(editor.getJSON()))
      },
      content: field.value ? JSON.parse(field.value) : '<p>Hello World👋</p>'
    }

  )

  return (
    <div className="w-full border border-input rounded-lg overflow-hidden dark:bg-input/30">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )


}
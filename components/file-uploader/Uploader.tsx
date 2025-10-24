"use client"

import React, { useCallback, useEffect } from 'react'
import { FileRejection, useDropzone } from 'react-dropzone'
import { Card, CardContent } from '../ui/card'
import { cn } from '@/lib/utils'
import { RenderEmptyState, RenderErrorState, RenderUploadedState, RenderUploadingState } from './RenderState'
import { toast } from 'sonner'
import { v4 as uuidv4 } from 'uuid'
import { useConstructUrl } from '@/hooks/use-construct-url'

interface uploaderState {
  id: string | null
  file: File | null
  uploading: boolean
  progress: number
  key?: string
  isDeleting: boolean
  error: boolean
  objectURL?: string
  fileType: 'image' | 'video'
}

interface iAppProps {
  value?: string
  onChange?: (value: string) => void
  fileTypeAccepted: 'image' | 'video'
}


function Uploader({ value, onChange, fileTypeAccepted }: iAppProps) {

  const fileUrl = useConstructUrl(value || '')

  const [fileState, setFileState] = React.useState<uploaderState>({ id: null, file: null, uploading: false, progress: 0, isDeleting: false, error: false, fileType: fileTypeAccepted, key: value, objectURL: value ? fileUrl : undefined })


  const UploadOnCloud = useCallback(
    async (file: File) => {
      setFileState(prev => ({ ...prev, uploading: true, progress: 0 }))

      try {
        const preSignedResponse = await fetch("/api/s3/upload",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: file.name,
              contentType: file.type, size: file.size, isImage: fileTypeAccepted === 'image' ? true : false
            })
          })

        if (!preSignedResponse.ok) {
          toast.error("Failed to get pre-signed url");
          setFileState(prev => ({ ...prev, uploading: false, progress: 0, error: true }))
          return;

        }

        const { preSignedUrl, key } = await preSignedResponse.json();
        // console.log("preSignedUrl", preSignedUrl, "key", key);

        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const progress = Math.round((event.loaded / event.total) * 100);
              setFileState(prev => ({ ...prev, progress }));
            }
          }

          xhr.onload = () => {
            if (xhr.status === 200 || xhr.status === 201 || xhr.status === 204) {
              setFileState(prev => ({ ...prev, uploading: false, progress: 100, key, error: false }))
              onChange?.(key)
              toast.success("File uploaded successfully")
              resolve();
            } else {
              // console.log("xhr is", xhr);
              console.log("File upload failed with status:", xhr.status);

              console.log("File upload failed with status:", xhr.responseText);
              reject(new Error("File upload failed"));
            }
          }


          xhr.onerror = () => {
            console.log("xhr is", xhr);
            console.log("File upload failed with status:", xhr.responseText);
            console.log("File upload failed with status:", xhr.status);
            reject(new Error("File upload failed"));
          }

          xhr.open("PUT", preSignedUrl);
          xhr.setRequestHeader("Content-Type", file.type);
          xhr.send(file);



        })


      } catch (error: unknown) {
        console.log("error", error);

        toast.error("Failed to upload file , something went wrong");
        setFileState(prev => ({ ...prev, uploading: false, progress: 0, error: true }))

      }

    }, [fileTypeAccepted, onChange]
  )




  const onDrop = useCallback((acceptedFiles: File[]) => {

    if (acceptedFiles.length > 0) {

      if (fileState.objectURL && !fileState.objectURL.startsWith('http')) {
        URL.revokeObjectURL(fileState.objectURL)
      }

      setFileState({ id: uuidv4(), file: acceptedFiles[0], uploading: false, progress: 0, objectURL: URL.createObjectURL(acceptedFiles[0]), isDeleting: false, error: false, fileType: fileTypeAccepted })
      UploadOnCloud(acceptedFiles[0])
    }



  }, [fileState.objectURL, fileTypeAccepted, UploadOnCloud])





  function rejectedFiles(rejectedFiles: FileRejection[]) {

    if (rejectedFiles.length > 0) {
      const tooManyFiles = rejectedFiles.find(rejection => rejection?.errors[0].code === 'too-many-files')
      if (tooManyFiles) {
        toast.error("Too many files selected , maximum 1 file allowed")
        return
      }

      const tooLargeFile = rejectedFiles.find(rejection => rejection?.errors[0].code === 'file-too-large')
      if (tooLargeFile) {
        toast.error("Selected file is too large , maximum 5mb allowed")
        return
      }

    }
  }

  async function handleRemoveFile() {
    if (!fileState.objectURL || fileState.isDeleting) return
    try {

      setFileState(prev => ({ ...prev, isDeleting: true }))

      const response = await fetch("/api/s3/delete", {
        method: "DELETE",
        body: JSON.stringify({ key: fileState.key }),
        headers: { "Content-Type": "application/json" },
      });
      console.log("Error in delete file", response);

      if (!response.ok) {
        console.log("Failed to remove file from storage");
        setFileState(prev => ({ ...prev, isDeleting: false, error: true }))
        return

      }
      if (fileState.objectURL && !fileState.objectURL.startsWith('http')) {
        URL.revokeObjectURL(fileState.objectURL)
      }

      onChange?.('')

      setFileState({ id: null, file: null, uploading: false, progress: 0, isDeleting: false, error: false, fileType: fileTypeAccepted })

      toast.success("File deleted successfully")




    } catch (error: unknown) {
      console.log("Failed to remove file from storage", error);
      setFileState(prev => ({ ...prev, isDeleting: false, error: true }))

    }

  }

  function renderContent() {
    if (fileState.uploading) {
      return <RenderUploadingState progress={fileState.progress} file={fileState.file as File} />
    }
    if (fileState.error) {
      return <RenderErrorState />
    }

    if (fileState.objectURL) {
      return <RenderUploadedState previewUrl={fileState.objectURL} handleRemoveFile={handleRemoveFile} isDeleting={fileState.isDeleting} fileType={fileState.fileType} />
    }

    return <RenderEmptyState isDragActive={false} />

  }


  useEffect(() => {

    return () => {
      if (fileState.objectURL && !fileState.objectURL.startsWith('http')) {
        URL.revokeObjectURL(fileState.objectURL)
      }
    }
  }, [fileState.objectURL])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: fileTypeAccepted === 'video' ? { "video/*": [] } : { "image/*": [] }, multiple: false, maxFiles: 1, maxSize: 5 * 1024 * 1024, onDropRejected: rejectedFiles, disabled: fileState.uploading || fileState.isDeleting || fileState.error || !!fileState.objectURL })
  return (
    <Card {...getRootProps()} className={cn("relative border-2 border-dashed transition-colors duration-200 ease-in-out w-full h-64", isDragActive ? "border-primary bg-primary/10 border-solid" : "border-border hover:border-primary")} >
      <CardContent className='flex items-center justify-center w-full h-full'>
        <input {...getInputProps()} />
        {renderContent()}
      </CardContent>
    </Card>
  )
}

export default Uploader
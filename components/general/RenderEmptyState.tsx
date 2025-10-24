import { Ban, PlusCircle } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { buttonVariants } from '../ui/button'

interface iAppProps {
  title: string,
  description: string,
  buttonText: string,
  href: string
}

function RenderEmptyState({ buttonText, description, title, href }: iAppProps) {
  return (
    <div className='flex flex-col flex-1 h-full items-center justify-center rouded-md border-dashed border p-8 text-center animate-in fade-in-50'>
      <div className='flex size-20 items-center justify-center rounded-full bg-primary/10'>
        <Ban className='size-10 text-primary' />
      </div>
      <h2 className='text-xl font-semibold mt-6'>{title}</h2>
      <p className='mt-2 mb-8 text-center text-sm leading-tight text-muted-foreground'> {description}</p>
      <Link href={href} className={buttonVariants({})} >
        <PlusCircle className='size-4 mr-2' />
        {buttonText}
      </Link>
    </div>
  )
}

export default RenderEmptyState
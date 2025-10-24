import React from 'react'
import Link from 'next/link'
import { ArrowLeftIcon } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import Image from 'next/image'
import Logo from '@/public/logo.png'
function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className='relative flex min-h-svh flex-col items-center justify-center'>

      <Link href='/' className={buttonVariants({
        variant: 'outline',
        className: 'absolute left-4 top-4 '
      })}>
        <ArrowLeftIcon className='size-4' />
        Back
      </Link>

      <div className='flex w-full max-w-sm flex-col gap-5'>

        <Link href='/'
          className='flex items-center gap-2 self-center font-medium'
        >
          <Image src={Logo} alt='logo' width={34} height={34} className='bg-transparent' />
          <span>DevLadder</span>
        </Link>

        {children}


        <div className='text-balance text-center text-muted-foreground text-xs'>
          By clicking continue, you agree to our <span className='hover:underline hover:text-primary'>Terms of Service</span> and <span className='hover:underline hover:text-primary' >Privacy Policy</span>
        </div>


      </div>
    </div>
  )
}

export default layout
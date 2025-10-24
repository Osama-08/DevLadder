"use client"
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Logo from '@/public/logo.png'
import { PublicNavigationItems } from '@/constants/constants'
import ModeToggle from '@/components/ui/themeToggle'
import { authClient } from '@/lib/auth-client'
import { buttonVariants } from '@/components/ui/button'
import UserDropDown from './UserDropDown'
function NavBar() {

  const { data, isPending } = authClient.useSession()
  // console.log("data", data);

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-[backdrop-filter]:bg-background/60 px-4 py-2'>
      <div className='container mx-auto flex items-center px-4 md:px-6 lg:px-8' >
        <Link href={'/'} className='flex items-center space-x-2 mr-4 '>
          <Image src={Logo} alt='logo' className='size-8' />
          <span className='font-bold '>DevLadder</span>
        </Link>


        {/* Destop Navigation  */}

        <nav className='hidden md:flex md:flex-1 md:items-center md:justify-between' >
          <div className='flex items-center space-x-2'>
            {
              PublicNavigationItems.map((item, index) => (
                <Link href={item.href} key={`nav-item-${index}`} className='text-sm font-medium transition-colors hover:text-primary '>{item.name}</Link>
              ))
            }
            <Link href={data?.user.role === "admin" ? "/admin" : "/dashboard"} className='text-sm font-medium transition-colors hover:text-primary ' >Dashboard</Link>
          </div>
          <div className='flex items-center space-x-4' >
            <ModeToggle />
            {
              isPending ? null : data ? (

                <UserDropDown name={data.user.name} email={data.user.email} image={data.user.image || ""} isAdmin={data.user.role === "admin"} />

              ) : (
                <>
                  <Link href={'/login'} className={buttonVariants({ variant: "secondary" })}>Login</Link>
                  <Link href={'/login'} className={buttonVariants()}>Get Started</Link>
                </>
              )
            }


          </div>
        </nav>




      </div>
    </header>

  )
}

export default NavBar
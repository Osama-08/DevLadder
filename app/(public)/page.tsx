import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'
import { featureCardsDescription } from '@/constants/constants'
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { requireUser } from '../data/user/require-user'
import { headers } from "next/headers";
import { auth } from '@/lib/auth'

async function page() {

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const user = session?.user


  return (

    <>
      <section className=' relative py-20 '>
        <div className='flex flex-col items-center text-center space-y-8'>
          <Badge variant={"outline"}>The Future Of Online Education </Badge>
          <h1 className='text-4xl md:text-6xl font-bold tracking-tight'>Elevate Your Learning Experience </h1>
          <p className='max-w-[700px] text-muted-foreground md:text-xl' >
            Discover a new way to learn with our modern, interactive learning management system. Access high-quality courses anytime, anywhere.
          </p>
          <div className='flex flex-col sm:flex-row gap-4 mt-8'>
            <Link href={"/courses"} className={buttonVariants({ size: "lg" })}>Explore Courses </Link>
            {user && user?.id ? (
              <Link href={user && user?.role === "admin" ? "/admin" : "/dashboard"} className={buttonVariants({ size: "lg", variant: "outline" })}>
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className='grid grid-cols-1 md:grid-cols-2 mb-32 lg:grid-cols-4 gap-6 '>

        {
          featureCardsDescription.map((feature, index) => (
            <Card key={`feature-${index}`} className={`hover:shadow-lg transition-shadow `} >
              <CardHeader>
                <div className='text-4xl mb-4'>{feature.icon}</div>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className='text-muted-foreground'>{feature.description}</p>
              </CardContent>
            </Card>
          ))
        }

      </section>

    </>

  )
}

export default page
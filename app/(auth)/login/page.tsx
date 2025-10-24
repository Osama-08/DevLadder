
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation';
import React from 'react'
import LoginForm from './_component/LoginForm';

async function page() {
  const session = await auth.api.getSession({
    headers: await headers()
  })

  // console.log("session", session);

  if (session) {
    return redirect("/")
  }

  return (

    <LoginForm />

  )
}

export default page
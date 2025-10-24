
"use client"
import React, { useTransition } from 'react'
import { CardHeader, CardTitle, Card, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { GithubIcon, Loader, Send } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth-client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

function LoginForm() {

  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [githubPending, githubStartTransition] = useTransition()
  const [emailPending, StartEmailTransition] = useTransition()

  async function signIpWithGitHub() {

    githubStartTransition(async () => {
      try {
        await authClient.signIn.social({
          provider: "github",
          callbackURL: "/",
          fetchOptions: {
            onSuccess: () => {
              toast.success("signed in with github , redirecting...")
            },
            onError: () => {
              toast.error("something went wrong")
            }
          }
        });

      } catch (error: unknown) {
        console.log("Error signing in with github", error)
        toast.error('Something went wrong')
      }
    })

  }


  async function signInWithEmail() {
    StartEmailTransition(async () => {
      try {
        await authClient.emailOtp.sendVerificationOtp({
          email,
          type: "sign-in",
          fetchOptions: {
            onSuccess: () => {
              toast.success("signed in with email , redirecting...")
              router.push(`/verify-email?email=${email}`)
            },
            onError: () => {
              toast.error("something went wrong")
            }
          }
        })
      } catch (error: unknown) {
        console.log("Error signing in with email", error)
        toast.error('Something went wrong')
      }
    })
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-xl'>Welcome back! </CardTitle>
        <CardDescription>Login with your email or Github account </CardDescription>
      </CardHeader>

      <CardContent className='flex flex-col gap-4'>
        <Button disabled={githubPending} className='w-full' onClick={signIpWithGitHub} variant={'outline'}>
          {
            githubPending ? (
              <>
                <Loader className='mr-2 size-4 animate-spin' />
                <span>Loading....</span>
              </>
            ) : (
              <>
                <GithubIcon className='mr-2 size-4' />
                Sign in with Github
              </>
            )
          }
        </Button>

        <div className='relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border '>

          <span className='relative z-10 bg-card px-2 text-muted-foreground'>Or continue with </span>
        </div>

        <div className='grid gap-3'>
          <div className='grid gap-2'>
            <Label>Email</Label>
            <Input type='email' placeholder='johnDoe@gmail.com' onChange={(e) => setEmail(e.target.value)} value={email} />
          </div>
          <Button disabled={emailPending} onClick={signInWithEmail}>
            {
              emailPending ? (
                <>
                  <Loader className='mr-2 size-4 animate-spin' />
                  <span>Loading....</span>
                </>
              ) : (
                <>
                  <Send className='mr-2 size-4' />
                  Sign in with Email
                </>
              )
            }

          </Button>
        </div>

      </CardContent>



    </Card>


  )

}




export default LoginForm
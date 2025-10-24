"use client"
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardDescription, CardContent, CardTitle } from "@/components/ui/card"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { authClient } from "@/lib/auth-client";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

function VerifyRequest() {

  const [otp, setOtp] = React.useState('');
  const [emailPending, StartEmailTransition] = useTransition()
  const params = useSearchParams()
  const email = params.get('email') as string
  const router = useRouter()

  const isOtpCompleted = otp.length === 6

  async function verifyOtp() {
    StartEmailTransition(async () => {
      try {
        await authClient.signIn.emailOtp({
          email,
          otp,
          fetchOptions: {
            onSuccess: () => {
              toast.success("Verified successfully , redirecting...")
              router.push("/")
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

    <Card className="w-full mx-auto">
      <CardHeader className="text-center" >
        <CardTitle className="text-xl">Please check your email</CardTitle>
        <CardDescription>We have sent a verification code to your email. please check your inbox and enter the code below</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-col items-center space-y-2" >
          <InputOTP maxLength={6} value={otp} onChange={value => setOtp(value)} className="gap-2 "   >
            <InputOTPGroup>

              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />

            </InputOTPGroup>
            <InputOTPGroup>

              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />

            </InputOTPGroup>
          </InputOTP>
          <p className="text-sm text-muted-foreground" >Enter the 6 digit code send to your email</p>
        </div>
        <Button className="w-full" onClick={verifyOtp} disabled={emailPending || !isOtpCompleted}   >
          {
            emailPending ? <><Loader2 className="size-4 animate-spin" /> <span>Verifying ....</span> </> : "Verify"
          }
        </Button>
      </CardContent>

    </Card>

  )
}


export default function VerifyRequestRoute() {
  return (
    <Suspense>
      <VerifyRequest />
    </Suspense>
  )

}
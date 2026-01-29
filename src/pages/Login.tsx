import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { signInWithPassword, useAuth } from '../lib/auth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type FormValues = z.infer<typeof schema>

const Login = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const form = useForm<FormValues>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true })
    }
  }, [user, navigate])

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await signInWithPassword(values.email, values.password)
      const redirectTo = (location.state as { from?: Location })?.from?.pathname ?? '/'
      navigate(redirectTo, { replace: true })
    } catch (error) {
      form.setError('root', {
        message: (error as Error).message,
      })
    }
  })

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md space-y-6 rise-in">
        <div className="space-y-2">
          <p className="kicker">Secure access</p>
          <h1 className="section-title">Welcome back</h1>
          <p className="section-subtitle">Sign in to continue managing your pipeline.</p>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <p className="field-label">Email</p>
            <Input
              type="email"
              placeholder="you@company.com"
              {...form.register('email')}
            />
            {form.formState.errors.email ? (
              <p className="mt-1 text-xs text-danger">
                {form.formState.errors.email.message}
              </p>
            ) : null}
          </div>
          <div>
            <p className="field-label">Password</p>
            <Input type="password" {...form.register('password')} />
            {form.formState.errors.password ? (
              <p className="mt-1 text-xs text-danger">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>
          {form.formState.errors.root ? (
            <p className="text-xs text-danger">{form.formState.errors.root.message}</p>
          ) : null}
          <Button className="w-full" type="submit">
            Sign in
          </Button>
        </form>
      </Card>
    </div>
  )
}

export default Login

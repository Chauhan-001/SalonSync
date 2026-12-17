import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import PasswordField from '../../components/ui/PasswordField.jsx'
import TextField from '../../components/ui/TextField.jsx'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

function LoginForm() {
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [noticeType, setNoticeType] = useState(location.state?.notice ? 'success' : '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    const nextErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    setErrors(nextErrors)
    setNotice('')
    setNoticeType('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        setErrors({
          email: result.errors?.email || '',
          password: result.errors?.password || '',
        })
        setNotice(result.message || 'Could not sign in.')
        setNoticeType('error')
        return
      }

      const destination = result.user.role === 'owner' ? '/owner' : '/customer'
      navigate(destination, {
        replace: true,
        state: { user: result.user },
      })
    } catch {
      setNotice('Could not reach the server. Check that the backend is running and try again.')
      setNoticeType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    setErrors((currentErrors) => ({ ...currentErrors, email: '' }))
    setNotice('')
    setNoticeType('')
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    setErrors((currentErrors) => ({ ...currentErrors, password: '' }))
    setNotice('')
    setNoticeType('')
  }

  return (
    <div className="login">
      <div className="login__heading">
        <p className="eyebrow">WELCOME BACK</p>
        <h2>Sign in to SalonSync</h2>
        <p>Enter your details to continue.</p>
      </div>

      <form
        className="login__form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        <TextField
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
          error={errors.email}
        />

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={handlePasswordChange}
          required
          error={errors.password}
        />

        <Button
          type="submit"
          className="login__submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
          {!isSubmitting && <ArrowRight size={16} />}
        </Button>

        <p
          className={`login__note${noticeType ? ` login__note--${noticeType}` : ''}`}
          role="status"
          aria-live="polite"
        >
          {notice}
        </p>
      </form>

      <p className="login__signup">
        New to SalonSync? <Link to="/signup">Create an account</Link>
      </p>
    </div>
  )
}

export default LoginForm

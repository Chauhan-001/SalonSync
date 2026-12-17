import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import TextField from '../../components/ui/TextField.jsx'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    setErrors(nextErrors)
    setNotice('')
    setNoticeType('')

    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
      })
      const result = await response.json()

      if (!response.ok) {
        setNotice(result.message || 'Could not process the request.')
        setNoticeType('error')
        return
      }

      setNotice('If an account exists, a reset link has been sent to your email.')
      setNoticeType('success')
      setEmail('')
    } catch {
      setNotice('Could not reach the server. Check that the backend is running.')
      setNoticeType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login">
      <div className="login__heading">
        <p className="eyebrow">FORGOT PASSWORD</p>
        <h2>Reset your password</h2>
        <p>Enter your email address to receive reset instructions.</p>
      </div>

      <form className="login__form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <TextField
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setErrors((current) => ({ ...current, email: '' }))
          }}
          placeholder="you@example.com"
          autoComplete="email"
          required
          error={errors.email}
        />

        <Button type="submit" className="login__submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send reset instructions'}
        </Button>

        <p className={`login__note${noticeType ? ` login__note--${noticeType}` : ''}`} role="status" aria-live="polite">
          {notice}
        </p>
      </form>

      <p className="login__signup">
        Remember your password? <Link to="/login">Sign in</Link>
      </p>
    </div>
  )
}

export default ForgotPasswordPage

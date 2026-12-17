import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import PasswordField from '../../components/ui/PasswordField.jsx'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    setNotice('')
    setNoticeType('')

    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const result = await response.json()

      if (!response.ok) {
        setNotice(result.message || 'Could not reset password.')
        setNoticeType('error')
        return
      }

      setNotice('Password reset successfully. You can now sign in.')
      setNoticeType('success')
      setPassword('')
      setConfirmPassword('')
    } catch {
      setNotice('Could not reach the server.')
      setNoticeType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token) {
    return (
      <div className="login">
        <div className="login__heading">
          <p className="eyebrow">INVALID LINK</p>
          <h2>Reset password link is missing.</h2>
          <p>Please request a new password reset.</p>
        </div>
        <Button onClick={() => navigate('/forgot-password')}>
          Request reset link
        </Button>
      </div>
    )
  }

  return (
    <div className="login">
      <div className="login__heading">
        <p className="eyebrow">RESET PASSWORD</p>
        <h2>Create a new password</h2>
        <p>Choose a strong password for your account.</p>
      </div>

      <form className="login__form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <PasswordField
          id="password"
          label="New password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setErrors((current) => ({ ...current, password: '' }))
          }}
          required
          error={errors.password}
        />

        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value)
            setErrors((current) => ({ ...current, confirmPassword: '' }))
          }}
          required
          error={errors.confirmPassword}
        />

        <Button type="submit" className="login__submit" disabled={isSubmitting}>
          {isSubmitting ? 'Resetting…' : 'Reset password'}
        </Button>

        <p className={`login__note${noticeType ? ` login__note--${noticeType}` : ''}`} role="status" aria-live="polite">
          {notice}
        </p>
      </form>

      <p className="login__signup">
        <Link to="/login">Back to sign in</Link>
      </p>
    </div>
  )
}

export default ResetPasswordPage

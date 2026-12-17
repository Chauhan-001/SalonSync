import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import PasswordField from '../../components/ui/PasswordField.jsx'
import TextField from '../../components/ui/TextField.jsx'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')

function SignupForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accountType, setAccountType] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function clearError(field) {
    setErrors((currentErrors) => ({ ...currentErrors, [field]: '' }))
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    const nextErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      nextErrors.name = 'Name is required.'
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (!accountType) {
      nextErrors.accountType = 'Choose a customer or salon owner account.'
    }

    setErrors(nextErrors)
    setNotice('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
          role: accountType,
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        const serverErrors = result.errors || {}
        setErrors({
          name: serverErrors.name || '',
          email: serverErrors.email || '',
          password: serverErrors.password || '',
          confirmPassword: '',
          accountType: serverErrors.role || '',
        })
        setNotice(result.message || 'Could not create your account.')
        return
      }

      navigate('/login', {
        replace: true,
        state: { notice: 'Account created. You can now sign in.' },
      })
    } catch {
      setNotice('Could not reach the server. Check that the backend is running and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    setErrors((currentErrors) => ({
      ...currentErrors,
      password: '',
      confirmPassword: '',
    }))
    setNotice('')
  }

  return (
    <div className="signup">
      <div className="signup__heading">
        <p className="eyebrow">GET STARTED</p>
        <h2>Create your account</h2>
        <p>Tell us a little about yourself to get started.</p>
      </div>

      <form
        className="signup__form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        <TextField
          id="name"
          label="Full name"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            clearError('name')
          }}
          placeholder="Your name"
          autoComplete="name"
          required
          error={errors.name}
        />

        <TextField

          id="signup-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            clearError('email')
          }}

          placeholder="you@example.com"
          autoComplete="email"
          required
          error={errors.email}
        />

        <PasswordField
          id="signup-password"
          label="Password"
          value={password}
          onChange={handlePasswordChange}
          required
          error={errors.password}
        />

        <PasswordField
          id="confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value)
            clearError('confirmPassword')
          }}
          required
          error={errors.confirmPassword}
        />

        <fieldset
          className="account-type"
          aria-describedby={errors.accountType ? 'account-type-error' : undefined}
        >
          <legend className="account-type__legend">I am joining as</legend>
          <div className="account-type__options">
            <label
              className={`account-type__option${accountType === 'customer' ? ' account-type__option--selected' : ''}`}
            >

              <input
                type="radio"
                name="accountType"
                value="customer"
                checked={accountType === 'customer'}
                onChange={(event) => {
                  setAccountType(event.target.value)
                  clearError('accountType')
                }}
              />
              <span>
                <strong>Customer</strong>
                <small>Discover salons and book services.</small>
              </span>
            </label>

            <label
              className={`account-type__option${accountType === 'owner' ? ' account-type__option--selected' : ''}`}
            >
              <input
                type="radio"
                name="accountType"
                value="owner"
                checked={accountType === 'owner'}
                onChange={(event) => {
                  setAccountType(event.target.value)
                  clearError('accountType')
                }}
              />
              <span>
                <strong>Salon Owner</strong>
                <small>Manage your salon and appointments.</small>
              </span>
            </label>
          </div>
          {errors.accountType && (
            <p className="field__error" id="account-type-error">
              {errors.accountType}
            </p>
          )}
        </fieldset>

        <Button
          type="submit"
          className="signup__submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
          {!isSubmitting && <ArrowRight size={16} />}
        </Button>

        <p className="signup__note signup__note--error" role="status" aria-live="polite">
          {notice}
        </p>
      </form>

      <p className="signup__login">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  )
}

export default SignupForm

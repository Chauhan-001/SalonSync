import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import PasswordField from '../../components/ui/PasswordField.jsx'
import TextField from '../../components/ui/TextField.jsx'

function LoginForm() {
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(location.state?.notice || '')

  function handleSubmit(event) {
    event.preventDefault()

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

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setNotice('The login form is ready; authentication will be connected later.')
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    setErrors((currentErrors) => ({ ...currentErrors, email: '' }))
    setNotice('')
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    setErrors((currentErrors) => ({ ...currentErrors, password: '' }))
    setNotice('')
  }

  return (
    <div className="login">
      <div className="login__heading">
        <p className="eyebrow">WELCOME BACK</p>
        <h2>Sign in to SalonSync</h2>
        <p>Enter your details to continue.</p>
      </div>

      <form className="login__form" onSubmit={handleSubmit} noValidate>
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

        <Button type="submit" className="login__submit">
          Sign in
          <span aria-hidden="true">→</span>
        </Button>

        <p className="login__note" role="status" aria-live="polite">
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

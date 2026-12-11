import { useState } from 'react'
import TextField from './TextField.jsx'

function PasswordField({
  id,
  label,
  value,
  onChange,
  required = false,
  error,
}) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <TextField
      id={id}
      label={label}
      type={isVisible ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      placeholder="Enter your password"
      autoComplete="current-password"
      required={required}
      error={error}
      rightElement={
        <button
          className="field__action"
          type="button"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          {isVisible ? 'Hide' : 'Show'}
        </button>
      }
    />
  )
}

export default PasswordField

import { useState } from 'react'
import { Form, InputGroup, Button } from 'react-bootstrap'

export default function PasswordInput({ 
  label = 'Contraseña', 
  value, 
  onChange, 
  placeholder = 'Ingresa tu contraseña',
  required = true,
  name = 'password'
}) {
  const [showPassword, setShowPassword] = useState(false)

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  return (
    <Form.Group className="mb-3">
      <Form.Label>{label} {required && <span className="text-danger">*</span>}</Form.Label>
      <InputGroup>
        <Form.Control
          type={showPassword ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="form-control-custom"
        />
        <Button
          variant="outline-secondary"
          onClick={togglePasswordVisibility}
          style={{
            backgroundColor: 'var(--darker-bg)',
            borderColor: 'var(--border-color)',
            color: 'var(--gray-text)',
          }}
        >
          <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
        </Button>
      </InputGroup>
    </Form.Group>
  )
}
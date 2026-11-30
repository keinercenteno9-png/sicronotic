'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'

type RegistrationData = {
  nombres: string
  apellidos: string
  cedula: string
  email: string
  password: string
}

const initialForm: RegistrationData = {
  nombres: '',
  apellidos: '',
  cedula: '',
  email: '',
  password: '',
}

export default function RegistroPage() {
  const router = useRouter()
  const [form, setForm] = useState(initialForm)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [adminCode, setAdminCode] = useState('')
  const [isCodeVerified, setIsCodeVerified] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleVerifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminCode, verifyOnly: true }),
      })
      const result = await response.json()

      if (!response.ok) {
        setError(result.error ?? 'El código de administrador no es válido')
        return
      }

      setIsCodeVerified(true)
    } catch (error) {
      console.error('Error al verificar el código de administrador:', error)
      setError('No se pudo verificar el código. Intenta nuevamente.')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (form.password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, adminCode }),
      })
      const result = await response.json()

      if (!response.ok) {
        setError(result.error ?? 'No se pudo completar el registro')
        return
      }

      const loginResult = await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      })

      if (!loginResult?.ok) {
        setError('La cuenta se creó, pero no se pudo iniciar sesión. Intenta entrar desde /login.')
        return
      }

      router.replace('/')
      router.refresh()
    } catch (error) {
      console.error('Error al registrar profesor:', error)
      setError('No se pudo conectar con el servidor. Intenta nuevamente.')
    } finally {
      setIsLoading(false)
    }
  }

  function updateField(field: keyof RegistrationData, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-black via-green-950 to-black px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-white/20 bg-white/10 p-5 text-white shadow-2xl backdrop-blur-xl sm:p-8">
        <h1 className="text-center text-3xl font-bold">
          {isCodeVerified ? 'Registro de profesor' : 'Ingresa el código de admin'}
        </h1>
        <p className="mt-2 text-center text-sm text-white/70">
          {isCodeVerified
            ? 'Completa tus datos para crear una cuenta con permisos de publicación.'
            : 'Para continuar con el registro necesitas un código de administrador.'}
        </p>

        {error && (
          <p role="alert" className="mt-6 rounded-lg border border-red-400/40 bg-red-500/15 p-3 text-sm text-red-100">
            {error}
          </p>
        )}

        {!isCodeVerified ? (
          <form onSubmit={handleVerifyCode} className="mt-6 space-y-4">
            <label className="block space-y-1 text-sm">
              <span>Código de administrador</span>
              <input
                type="password"
                autoComplete="off"
                required
                value={adminCode}
                onChange={(event) => setAdminCode(event.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
              />
            </label>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-gradient-to-r from-green-600 to-emerald-700 py-3 font-semibold transition hover:from-green-500 hover:to-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Verificando…' : 'Continuar al registro'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span>Nombres</span>
                <input
                  autoComplete="given-name"
                  required
                  minLength={2}
                  value={form.nombres}
                  onChange={(event) => updateField('nombres', event.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span>Apellidos</span>
                <input
                  autoComplete="family-name"
                  required
                  minLength={2}
                  value={form.apellidos}
                  onChange={(event) => updateField('apellidos', event.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <span>Cédula</span>
              <input
                required
                minLength={3}
                value={form.cedula}
                onChange={(event) => updateField('cedula', event.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span>Correo electrónico</span>
              <input
                autoComplete="email"
                type="email"
                required
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span>Contraseña (mínimo 8 caracteres)</span>
              <input
                autoComplete="new-password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span>Confirmar contraseña</span>
              <input
                autoComplete="new-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-white outline-none focus:border-green-400"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-gradient-to-r from-green-600 to-emerald-700 py-3 font-semibold transition hover:from-green-500 hover:to-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Creando cuenta…' : 'Crear cuenta de profesor'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-white/70">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-semibold text-green-300 hover:text-green-200">
            Inicia sesión
          </Link>
        </p>
      </section>
    </main>
  )
}

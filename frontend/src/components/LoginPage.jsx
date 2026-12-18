import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icons.jsx'

const errorMessage = (error) => {
  if (!error) return 'تعذر تسجيل الدخول.'
  if (error.status === 401) return 'الإيميل أو كلمة المرور غير صحيحة.'
  if (error.status === 400) return 'اكتب إيميل صحيح وكلمة مرور.'
  return error.message || 'تعذر الاتصال بالسيرفر. تأكد إن السيرفر شغال وجرب تاني.'
}

export default function LoginPage() {
  const { login, bootError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')

    if (!email.trim() || !password) {
      setError('اكتب الإيميل وكلمة المرور.')
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-shell">
        <section className="login-hero" aria-label="عن المنصة">
          <div className="side-brand">
            <span className="brand-mark">
              <Icon name="shield" size={22} />
            </span>
            <div className="brand-text">
              <strong>Campus Desk</strong>
              <span>منصة الخدمات الجامعية</span>
            </div>
          </div>

          <h2>إدارة جامعتك من مكان واحد.</h2>
          <p className="hero-text">
            أقسام، دكاترة، مقررات، طلاب وتسجيلات — بواجهة سهلة وصلاحيات دقيقة.
          </p>

          <ul className="login-points">
            <li>
              <span className="point-icon">
                <Icon name="shield" size={17} />
              </span>
              أدوار وصلاحيات مرنة لكل فريق
            </li>
            <li>
              <span className="point-icon">
                <Icon name="dashboard" size={17} />
              </span>
              لوحة تحكم مباشرة بإحصائيات الجامعة
            </li>
            <li>
              <span className="point-icon">
                <Icon name="courses" size={17} />
              </span>
              إدارة كاملة للخدمات الأكاديمية
            </li>
          </ul>
        </section>

        <form className="login-form" onSubmit={submit}>
          <div className="login-head">
            <h1>تسجيل الدخول</h1>
            <p>ادخل بيانات حسابك للمتابعة.</p>
          </div>

          {bootError && !error && (
            <p className="alert-error" role="alert">
              {bootError}
            </p>
          )}

          <label className="field">
            البريد الإلكتروني
            <span className="input-wrap">
              <Icon name="mail" size={17} />
              <input
                type="email"
                autoComplete="username"
                dir="ltr"
                placeholder="name@university.edu"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={submitting}
                required
              />
            </span>
          </label>

          <label className="field">
            كلمة المرور
            <span className="input-wrap has-toggle">
              <Icon name="lock" size={17} />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                dir="ltr"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={submitting}
                required
              />
              <button
                type="button"
                className="icon-btn pw-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                tabIndex={-1}
              >
                <Icon name={showPassword ? 'eye-off' : 'eye'} size={17} />
              </button>
            </span>
          </label>

          {error && (
            <p className="alert-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جاري تسجيل الدخول...
              </>
            ) : (
              'تسجيل الدخول'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

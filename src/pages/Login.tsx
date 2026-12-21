import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Building2, KeyRound, Languages, Loader2, MapPin, Phone, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { useBrand } from '@/content/branding'
import { BlurBackdrop, ShowcaseMosaic } from '@/components/Showcase'
import { backendConnected } from '@/lib/supabase'
import { enterDemo, sendPasswordReset, setNewPassword, signIn, signUp, useSession } from '@/lib/backend'

type View = 'signin' | 'signup' | 'forgot'

export function Login() {
  const navigate = useNavigate()
  const { lang, toggleLang } = useI18n()
  const brand = useBrand()
  const mode = useSession((s) => s.mode)
  const recovery = useSession((s) => s.recovery)
  const loadError = useSession((s) => s.saveError)

  const [view, setView] = useState<View>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const fa = lang === 'fa'

  // Once signed in, go to the right place.
  useEffect(() => {
    if (recovery) return
    if (mode === 'admin') navigate('/app/dashboard', { replace: true })
    else if (mode === 'customer') navigate('/portal', { replace: true })
  }, [mode, recovery, navigate])

  async function run(fn: () => Promise<void>) {
    setBusy(true); setError(null); setNotice(null)
    try { await fn() } catch (err) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : String(err)
      setError(msg)
    } finally { setBusy(false) }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (recovery) {
      return run(async () => {
        if (password.length < 8) throw new Error(fa ? 'رمز عبور باید حداقل ۸ حرف باشد.' : 'Use at least 8 characters.')
        await setNewPassword(password)
        setPassword('')
        setNotice(fa ? 'رمز عبور جدید ذخیره شد.' : 'Your new password is saved.')
      })
    }
    if (view === 'forgot') {
      return run(async () => {
        await sendPasswordReset(email)
        setNotice(fa ? 'اگر این ایمیل ثبت شده باشد، لینک تغییر رمز برای شما ارسال شد.' : 'If this email has an account, a reset link is on its way.')
      })
    }
    if (view === 'signup') {
      return run(async () => {
        if (password.length < 8) throw new Error(fa ? 'رمز عبور باید حداقل ۸ حرف باشد.' : 'Use at least 8 characters.')
        const { needsConfirmation } = await signUp(email, password)
        if (needsConfirmation) setNotice(fa ? 'ایمیل خود را باز کنید و لینک تایید را بزنید، سپس وارد شوید.' : 'Check your email and open the confirmation link, then sign in here.')
        setPassword('')
      })
    }
    return run(() => signIn(email, password))
  }

  function onDemo() {
    enterDemo()
    navigate('/app/dashboard')
  }

  function onDemoPortal() {
    enterDemo()
    navigate('/portal')
  }

  const title = recovery
    ? (fa ? 'رمز عبور جدید' : 'Choose a new password')
    : view === 'signup' ? (fa ? 'ساخت حساب' : 'Create your account')
    : view === 'forgot' ? (fa ? 'فراموشی رمز عبور' : 'Reset your password')
    : (fa ? 'خوش آمدید' : 'Welcome')

  const subtitle = recovery
    ? (fa ? 'یک رمز عبور جدید برای حساب خود انتخاب کنید.' : 'Pick a new password for your account.')
    : view === 'signup' ? (fa ? 'از همان ایمیلی استفاده کنید که به دفتر فروش داده‌اید.' : 'Use the same email you gave the sales office, so we can link your apartment.')
    : view === 'forgot' ? (fa ? 'ایمیل خود را وارد کنید تا لینک تغییر رمز را بفرستیم.' : 'Enter your email and we will send you a reset link.')
    : (fa ? 'برای دیدن آپارتمان، اقساط و پیشرفت پروژه وارد شوید.' : 'Sign in to see your apartment, your installments and the construction progress.')

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#081426] lg:block">
        <BlurBackdrop src={brand.images.hero} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#081426]/40 via-[#081426]/70 to-[#081426]" />

        <div className="relative flex h-full flex-col justify-between gap-8 p-10 xl:p-12">
          <div className="flex items-center gap-3 text-white">
            <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-white p-1.5">
              <img src={brand.images.logo} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="font-display text-xl font-extrabold">{brand.brandName}</div>
              <div className="font-fa text-sm text-white/70">{brand.brandNameFa}</div>
            </div>
          </div>

          <ShowcaseMosaic className="h-[min(40vh,400px)] w-full max-w-[620px]" />

          <div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }}
              className="font-display text-3xl font-extrabold leading-tight text-white xl:text-4xl"
            >
              {brand.heroTitle}
              <span className="mt-1 block bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent">{brand.heroSubtitle}</span>
            </motion.h1>
            <p className="mt-4 font-fa text-lg text-white/80">{brand.heroTitleFa}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              {[
                { icon: Building2, label: fa ? 'آپارتمان شما' : 'Your apartment' },
                { icon: Wallet, label: fa ? 'اقساط و رسیدها' : 'Installments & receipts' },
                { icon: Sparkles, label: fa ? 'پیشرفت ساخت' : 'Construction progress' },
              ].map((f) => (
                <span key={f.label} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/85 backdrop-blur">
                  <f.icon className="h-4 w-4 text-gold-300" />
                  {f.label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-gold-300" />{fa ? brand.addressFa : brand.address}</span>
            {brand.phone && <span className="inline-flex items-center gap-2" dir="ltr"><Phone className="h-4 w-4 text-gold-300" />{brand.phone}</span>}
          </div>
        </div>
      </div>

      {/* Sign-in panel */}
      <div className="relative flex items-center justify-center bg-white px-6 py-12">
        <button onClick={toggleLang} className="btn-outline absolute end-6 top-6 px-3 py-2 text-sm">
          <Languages className="h-4 w-4" />
          {lang === 'en' ? 'دری' : 'English'}
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <img src={brand.images.logo} alt="" className="h-12 w-12 object-contain" />
            <div>
              <div className="font-display text-lg font-extrabold text-ink-900">{brand.brandName}</div>
              <div className="font-fa text-xs text-ink-400">{brand.brandNameFa}</div>
            </div>
          </div>

          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink-900">{title}</h2>
          <p className="mt-1.5 text-ink-500">{subtitle}</p>

          {backendConnected ? (
            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              {!recovery && (
                <div>
                  <label className="label" htmlFor="login-email">{fa ? 'ایمیل' : 'Email'}</label>
                  <input id="login-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
                </div>
              )}
              {view !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="label" htmlFor="login-password">{recovery ? (fa ? 'رمز عبور جدید' : 'New password') : (fa ? 'رمز عبور' : 'Password')}</label>
                    {view === 'signin' && !recovery && (
                      <button type="button" onClick={() => { setView('forgot'); setError(null); setNotice(null) }} className="text-xs font-semibold text-brand-600 hover:underline">
                        {fa ? 'فراموش کردید؟' : 'Forgot?'}
                      </button>
                    )}
                  </div>
                  <input id="login-password" className="input" type="password" autoComplete={view === 'signup' || recovery ? 'new-password' : 'current-password'} required minLength={view === 'signin' && !recovery ? 1 : 8} value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
                </div>
              )}

              {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
              {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}

              <button type="submit" disabled={busy || mode === 'loading'} className="btn-primary w-full py-3 text-base disabled:opacity-60">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : recovery ? <KeyRound className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
                {recovery ? (fa ? 'ذخیره رمز' : 'Save password')
                  : view === 'signup' ? (fa ? 'ساخت حساب' : 'Create account')
                  : view === 'forgot' ? (fa ? 'ارسال لینک' : 'Send reset link')
                  : (fa ? 'ورود' : 'Sign in')}
              </button>

              {!recovery && (
                <p className="text-center text-sm text-ink-500">
                  {view === 'signin' ? (
                    <>{fa ? 'حساب ندارید؟' : 'New here?'}{' '}
                      <button type="button" onClick={() => { setView('signup'); setError(null); setNotice(null) }} className="font-semibold text-brand-600 hover:underline">{fa ? 'ساخت حساب' : 'Create an account'}</button></>
                  ) : (
                    <button type="button" onClick={() => { setView('signin'); setError(null); setNotice(null) }} className="font-semibold text-brand-600 hover:underline">{fa ? 'بازگشت به ورود' : 'Back to sign in'}</button>
                  )}
                </p>
              )}
              {mode === 'signedOut' && loadError && <p className="text-center text-xs text-rose-600">{fa ? 'خطا در اتصال:' : 'Connection problem:'} {loadError}</p>}
            </form>
          ) : (
            <p className="mt-8 rounded-xl bg-gold-50 px-4 py-3 text-sm text-gold-800 ring-1 ring-gold-200">
              {fa ? 'ورود با حساب هنوز فعال نشده است. نسخه نمایشی را ببینید.' : 'Account sign-in is not switched on yet. You can explore the demo below.'}
            </p>
          )}

          {(brand.showDemoButton || !backendConnected) && !recovery && (
            <div className="mt-8 border-t border-ink-100 pt-6">
              <p className="mb-3 text-xs font-semibold text-ink-400">{fa ? 'نسخه نمایشی با داده‌های نمونه' : 'Demo with sample data — nothing is saved'}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={onDemoPortal} className="btn-outline w-full py-2.5 text-sm">
                  {fa ? 'پورتال مشتری' : 'Customer portal'}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
                <button type="button" onClick={onDemo} className="btn-outline w-full py-2.5 text-sm">
                  {fa ? 'برنامه مدیریت' : 'Management app'}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Egg, ShieldCheck, Users, Sparkles, ArrowUpRight, CircleHelp } from 'lucide-react'
import { toast } from 'sonner'

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/12 text-white ring-1 ring-white/15">
        <Egg size={22} strokeWidth={1.8} />
      </div>
      <div>
        <div className="font-bold tracking-tight text-white">
          TelurTernak<span className="text-[#BBD2B9]">.</span>
        </div>
        <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white/55">
          Farm management
        </div>
      </div>
    </div>
  )
}

export function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('Isi username dan password terlebih dahulu.')
      return
    }
    setLoading(true)
    try {
      const res = await signIn('credentials', {
        username,
        password,
        redirect: false,
      })
      if (res?.error) {
        setError('Username atau password salah. Periksa kembali akun Anda.')
        toast.error('Login gagal')
      } else {
        toast.success('Selamat datang kembali!')
        router.refresh()
      }
    } catch (err) {
      setError('Terjadi kesalahan. Coba lagi.')
      toast.error('Terjadi kesalahan jaringan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F5F1E8]">
      {/* Left panel - marketing */}
      <div className="relative hidden w-[48%] flex-col justify-between overflow-hidden bg-[#355E3B] p-12 text-white lg:flex xl:p-16">
        <div className="absolute -right-28 -top-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-4 h-64 w-64 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-28 h-[480px] w-[480px] rounded-full bg-[#6F9475]/20 blur-2xl" />

        <Brand />

        <div className="relative max-w-lg">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/80">
            <Sparkles size={14} /> Sistem manajemen peternakan
          </div>
          <h1 className="text-5xl font-bold leading-[1.12] tracking-[-.04em] xl:text-6xl">
            Data yang rapi,
            <br />
            <span className="text-[#C7DCC2]">peternakan</span>
            <br />
            lebih terkendali.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
            Kelola produksi harian, pantau persediaan, dan buat laporan telur bebek dalam satu dashboard yang mudah digunakan.
          </p>
          <div className="mt-10 flex gap-8">
            <div>
              <div className="text-2xl font-bold">01</div>
              <div className="mt-1 text-xs text-white/55">Dashboard terpadu</div>
            </div>
            <div>
              <div className="text-2xl font-bold">02</div>
              <div className="mt-1 text-xs text-white/55">Stok terpantau</div>
            </div>
            <div>
              <div className="text-2xl font-bold">03</div>
              <div className="mt-1 text-xs text-white/55">Laporan praktis</div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between text-[11px] text-white/45">
          <span>© 2026 TelurTernak</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={13} /> Sistem terenkripsi
          </span>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
        <form onSubmit={submit} className="w-full max-w-[390px]">
          <div className="mb-8 lg:hidden">
            <div className="inline-flex rounded-2xl bg-[#355E3B] p-3 text-white">
              <Egg size={25} />
            </div>
            <div className="mt-3 text-lg font-bold text-[#355E3B]">
              TelurTernak<span className="text-[#6F9475]">.</span>
            </div>
          </div>

          <div className="mb-8">
            <div className="text-xs font-bold uppercase tracking-[.18em] text-[#6F9475]">
              Selamat datang kembali
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#26332B]">Masuk ke akun</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#7B857C]">
              Masukkan akun untuk melanjutkan ke sistem pendataan peternakan.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <label className="block text-xs font-semibold text-[#455448]">
            Username
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#DDE2DA] bg-white px-3.5 transition focus-within:border-[#6F9475] focus-within:ring-4 focus-within:ring-[#6F9475]/10">
              <Users size={16} className="text-[#8B948D]" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-12 w-full bg-transparent text-sm outline-none"
                placeholder="Masukkan username"
                autoComplete="username"
                disabled={loading}
              />
            </div>
          </label>

          <label className="mt-5 block text-xs font-semibold text-[#455448]">
            Password
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#DDE2DA] bg-white px-3.5 transition focus-within:border-[#6F9475] focus-within:ring-4 focus-within:ring-[#6F9475]/10">
              <ShieldCheck size={16} className="text-[#8B948D]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full bg-transparent text-sm outline-none"
                placeholder="Masukkan password"
                autoComplete="current-password"
                disabled={loading}
              />
            </div>
          </label>

          <div className="mt-4 flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#7B857C]">
              <input type="checkbox" className="accent-[#355E3B]" /> Ingat saya
            </label>
            <button
              type="button"
              className="font-semibold text-[#355E3B] hover:text-[#6F9475]"
              onClick={() => toast.info('Hubungi administrator untuk reset password')}
            >
              Lupa password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#355E3B] text-sm font-bold text-white shadow-lg shadow-[#355E3B]/15 transition hover:bg-[#294A30] disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Memproses...
              </>
            ) : (
              <>
                Masuk ke dashboard <ArrowUpRight size={16} />
              </>
            )}
          </button>

          <div className="mt-5 rounded-xl border border-[#E1E6DD] bg-white/70 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#59665B]">
              <CircleHelp size={14} /> Akun demo
            </div>
            <div className="mt-1.5 text-xs text-[#7B857C]">
              Username: <span className="font-semibold text-[#26332B]">admin</span> · Password:{" "}
              <span className="font-semibold text-[#26332B]">admin123</span>
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-[#9AA39B]">
              Akun aman dengan password ter-hash. Data tersimpan di database.
            </p>
          </div>

          <p className="mt-8 text-center text-[10px] text-[#9AA39B]">
            Dengan masuk, Anda menggunakan sistem TelurTernak.
          </p>
        </form>
      </div>
    </div>
  )
}

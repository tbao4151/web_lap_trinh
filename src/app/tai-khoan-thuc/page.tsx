import { notFound } from 'next/navigation';
import { readAuthConfig } from '@/server/auth/config';
import { AuthPilotForm } from './auth-pilot-form';

export const dynamic = 'force-dynamic';
export const metadata = {title: 'Tài khoản thử nghiệm | AlgoAcademy', robots: {index: false, follow: false}};

export default function AuthPilotPage() {
  if (readAuthConfig(process.env).kind !== 'ready') notFound();
  return <main className="mx-auto w-full max-w-xl px-6 py-12">
    <h1 className="text-2xl font-semibold">Tài khoản thử nghiệm</h1>
    <p className="mt-2 text-sm">Khu vực kiểm thử xác thực thật. Tài khoản tại đây không phải tài khoản Demo. Chưa mở đăng ký hoặc sử dụng dữ liệu học tập thật.</p>
    <AuthPilotForm />
  </main>;
}

'use client';

import { useEffect, useState, type FormEvent } from 'react';

type PilotPrincipal = {userId: string; roles: string[]};
const endpoint = '/api/v1/auth/session';
const messages: Record<string,string> = {
  unauthenticated:'Email hoặc mật khẩu không hợp lệ, hoặc phiên đã kết thúc.',
  auth_unavailable:'Dịch vụ xác thực hiện không khả dụng.',
  try_later:'Đã vượt giới hạn thử đăng nhập. Vui lòng thử lại sau.',
  invalid_request:'Thông tin nhập không hợp lệ.',
  forbidden_origin:'Yêu cầu không đến từ địa chỉ được phép.',
};

export function AuthPilotForm() {
  const [principal,setPrincipal] = useState<PilotPrincipal|null>(null);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(endpoint,{cache:'no-store',signal:controller.signal});
        const body = await response.json();
        if (response.ok) setPrincipal(body.principal);
        else if (response.status !== 401) setMessage(messages[body.error] ?? messages.auth_unavailable);
      } catch { if (!controller.signal.aborted) setMessage(messages.auth_unavailable); }
      finally { if (!controller.signal.aborted) setBusy(false); }
    }
    void load();
    return () => controller.abort();
  },[]);

  async function mutate(body: Record<string,string>) {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
      const data = await response.json();
      if (!response.ok) {
        setMessage(messages[data.error] ?? messages.auth_unavailable);
        return;
      }
      setPrincipal(data.signedOut ? null : data.principal);
    } catch { setMessage(messages.auth_unavailable); }
    finally { setBusy(false); }
  }
  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = {action:'sign-in',email:String(data.get('email') ?? ''),password:String(data.get('password') ?? '')};
    event.currentTarget.reset();
    void mutate(body);
  }

  return <section className="mt-6 rounded-lg border border-current/20 p-5" aria-busy={busy}>
    {principal ? <div className="space-y-4">
      <h2 className="font-semibold">Đã xác thực phiên thật</h2>
      <p>Quyền được cấp từ server: {principal.roles.join(', ')}</p>
      <button type="button" disabled={busy} onClick={() => void mutate({action:'sign-out'})} className="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">Đăng xuất</button>
    </div> : <form onSubmit={login} className="space-y-4">
      <div><label htmlFor="pilot-email" className="block text-sm font-medium">Email</label><input id="pilot-email" name="email" type="email" required autoComplete="username" maxLength={320} className="mt-1 w-full rounded-md border border-current/30 bg-transparent px-3 py-2" /></div>
      <div><label htmlFor="pilot-password" className="block text-sm font-medium">Mật khẩu</label><input id="pilot-password" name="password" type="password" required autoComplete="current-password" maxLength={1024} className="mt-1 w-full rounded-md border border-current/30 bg-transparent px-3 py-2" /></div>
      <button type="submit" disabled={busy} className="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">Đăng nhập</button>
    </form>}
    <p role="status" className="mt-3 text-sm">{busy ? 'Đang xác minh...' : message}</p>
  </section>;
}

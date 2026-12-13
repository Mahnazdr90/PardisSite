'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

interface MessageResponse {
  messages: Array<{ id: number; orderId: number; body: string }>;
  latestId: number;
}

type PermissionState = NotificationPermission | 'unsupported';

export function OrderApprovalNotifications({ initialLatestId }: { initialLatestId: number }) {
  const router = useRouter();
  const lastId = useRef(initialLatestId);
  const [permission, setPermission] = useState<PermissionState>('default');
  const [liveMessage, setLiveMessage] = useState('');

  useEffect(() => {
    setPermission('Notification' in window ? Notification.permission : 'unsupported');
  }, []);

  useEffect(() => {
    let active = true;
    const checkForMessages = async () => {
      try {
        const response = await fetch(`/api/orders/messages?after=${lastId.current}`, { cache: 'no-store' });
        if (!response.ok) return;
        const result = (await response.json()) as MessageResponse;
        if (!active || result.messages.length === 0) return;

        lastId.current = result.messages[result.messages.length - 1].id;
        setLiveMessage(result.messages[0].body);
        if ('Notification' in window && Notification.permission === 'granted') {
          for (const message of result.messages) {
            new Notification('پردیس جواهریان · سفارش', {
              body: message.body,
              tag: `pardis-order-${message.orderId}`,
            });
          }
        }
        router.refresh();
      } catch {
        // The in-panel message remains available if browser notifications or polling are unavailable.
      }
    };

    const timer = window.setInterval(() => void checkForMessages(), 12_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [permission, router]);

  async function enableNotifications() {
    if (!('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    try {
      setPermission(await Notification.requestPermission());
    } catch {
      setPermission('denied');
    }
  }

  if (permission === 'granted' && !liveMessage) return null;
  if (permission === 'unsupported' && !liveMessage) return null;

  return (
    <aside className="mx-auto w-full max-w-[1200px] space-y-2 px-5 pt-3 md:px-8" aria-live="polite">
      {permission === 'default' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 text-[0.875rem]">
          <span>برای دریافت اعلان تغییر وضعیت سفارش، اعلان مرورگر را فعال کنید.</span>
          <button type="button" onClick={enableNotifications} className="rounded-full border border-line-strong px-4 py-2 font-medium text-crimson hover:bg-ivory">
            فعال‌سازی اعلان مرورگر
          </button>
        </div>
      )}
      {permission === 'denied' && (
        <p className="rounded-xl border border-line bg-white px-4 py-3 text-[0.875rem] text-taupe">
          اعلان مرورگر مسدود است؛ پیام‌های مدیر در بخش سفارش‌ها ذخیره می‌شوند.
        </p>
      )}
      {liveMessage && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-sage bg-sage/50 px-4 py-3 text-[0.9375rem]" role="status">
          <span>{liveMessage}</span>
          <button type="button" onClick={() => setLiveMessage('')} aria-label="بستن پیام" className="shrink-0 text-taupe">×</button>
        </div>
      )}
    </aside>
  );
}

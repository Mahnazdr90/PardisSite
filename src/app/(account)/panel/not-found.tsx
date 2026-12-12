import Link from 'next/link';
import { Card, secondaryButton } from '@/components/account/ui';

/** A panel address with nothing behind it, such as an account that does not exist. */
export default function PanelNotFound() {
  return (
    <Card className="mx-auto max-w-[32rem] text-center">
      <p className="text-[1.125rem] font-semibold">این صفحه پیدا نشد.</p>
      <p className="mt-1 text-taupe">شاید این حساب دیگر وجود ندارد یا نشانی اشتباه است.</p>
      <Link href="/panel/" className={`${secondaryButton} mt-5`}>
        بازگشت به پنل
      </Link>
    </Card>
  );
}

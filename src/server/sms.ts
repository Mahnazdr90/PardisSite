import 'server-only';

/** The configured gateway must accept a bearer token and a JSON { to, message } request. */
export function smsGatewayIsConfigured(): boolean {
  return Boolean(process.env.SMS_GATEWAY_URL && process.env.SMS_GATEWAY_TOKEN);
}

export async function sendPasswordResetSms(mobile: string, code: string): Promise<void> {
  const endpoint = process.env.SMS_GATEWAY_URL;
  const token = process.env.SMS_GATEWAY_TOKEN;
  if (!endpoint || !token) throw new Error('SMS gateway is not configured.');

  const url = new URL(endpoint);
  if (url.protocol !== 'https:') throw new Error('The SMS gateway URL must use HTTPS.');

  const sender = process.env.SMS_SENDER_ID;
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: mobile,
      message: `کد بازیابی رمز عبور پردیس: ${code}`,
      ...(sender ? { sender } : {}),
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`SMS gateway returned HTTP ${response.status}.`);
}

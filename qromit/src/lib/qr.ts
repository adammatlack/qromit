import QRCode from 'qrcode'
import { customAlphabet } from 'nanoid'

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 8)

export function generateSlug(): string {
  return nanoid()
}

export function getRedirectUrl(slug: string): string {
  return `${process.env.NEXT_PUBLIC_APP_URL}/r/${slug}`
}

export async function generateQRDataUrl(
  slug: string,
  options: { fgColor?: string; bgColor?: string } = {}
): Promise<string> {
  const url = getRedirectUrl(slug)
  return QRCode.toDataURL(url, {
    width: 400,
    margin: 2,
    color: {
      dark: options.fgColor || '#000000',
      light: options.bgColor || '#ffffff',
    },
    errorCorrectionLevel: 'M',
  })
}

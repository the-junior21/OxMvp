import 'server-only'
import { cookies } from 'next/headers'
import { defaultLocale } from '@/src/locales/config'

const dictionaries = {
  en: () => import('./en/lang.json').then((module) => module.default),
}

type Locale = keyof typeof dictionaries

export const getLocales = () => Object.keys(dictionaries) as Array<Locale>

export const getLocale = async (): Promise<Locale> => {
  const cookieStore = await cookies()
  const localeCookies = cookieStore.get('locale')?.value ?? defaultLocale

  if (!getLocales().includes(localeCookies as Locale)) {
    return defaultLocale
  }

  return localeCookies as Locale
}

export const getDictionary = async () => {
  const locale = await getLocale()
  return dictionaries[locale]()
}
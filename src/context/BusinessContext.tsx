import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { brand } from '../brand.config'
import {
  friendlyError,
  getBusinessHours,
  getServices,
  getSettings,
  getStaff,
  getStaffServices,
} from '../lib/api'
import type { BusinessHour, BusinessSettings, Service, Staff, StaffService } from '../lib/types'

interface BusinessData {
  settings: BusinessSettings | null
  services: Service[]
  staff: Staff[]
  staffServices: StaffService[]
  hours: BusinessHour[]
  loading: boolean
  error: string | null
}

interface BusinessState extends BusinessData {
  reload: () => Promise<void>
}

const initial: BusinessData = {
  settings: null,
  services: [],
  staff: [],
  staffServices: [],
  hours: [],
  loading: true,
  error: null,
}

const BusinessContext = createContext<BusinessState | null>(null)

export function BusinessProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BusinessData>(initial)

  const reload = useCallback(async () => {
    try {
      const [settings, services, staff, staffServices, hours] = await Promise.all([
        getSettings(),
        getServices(),
        getStaff(),
        getStaffServices(),
        getBusinessHours(),
      ])
      setData({ settings, services, staff, staffServices, hours, loading: false, error: null })
    } catch (e) {
      console.error(e)
      setData((d) => ({ ...d, loading: false, error: friendlyError(e) }))
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  useEffect(() => {
    const businessName = data.settings?.business_name || brand.name
    const isAdmin = window.location.pathname.startsWith('/admin')
    const appName = isAdmin ? `${businessName} Admin` : businessName

    const manifest = {
      name: appName,
      short_name: businessName,
      start_url: isAdmin ? '/admin' : '/',
      scope: isAdmin ? '/admin' : '/',
      display: 'standalone',
      background_color: '#111111',
      theme_color: '#111111',
      icons: [
        {
          src: `${window.location.origin}/icons/icon-192.png`,
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: `${window.location.origin}/icons/icon-512.png`,
          sizes: '512x512',
          type: 'image/png',
        },
      ],
    }

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' })
    const manifestUrl = URL.createObjectURL(blob)

    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'manifest'
      document.head.appendChild(link)
    }
    link.href = manifestUrl

    let appleTitle = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]')
    if (!appleTitle) {
      appleTitle = document.createElement('meta')
      appleTitle.name = 'apple-mobile-web-app-title'
      document.head.appendChild(appleTitle)
    }
    appleTitle.content = businessName

    return () => {
      URL.revokeObjectURL(manifestUrl)
    }
  }, [data.settings?.business_name])

  return <BusinessContext.Provider value={{ ...data, reload }}>{children}</BusinessContext.Provider>
}

export function useBusiness(): BusinessState {
  const ctx = useContext(BusinessContext)
  if (!ctx) throw new Error('useBusiness debe usarse dentro de BusinessProvider')
  return ctx
}

"use client"

import { useI18n, type Locale } from "@/lib/i18n"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { GlobeIcon } from "lucide-react"

export function LocaleSwitcher() {
  const { locale, setLocale } = useI18n()

  return (
    <div className="flex items-center gap-1.5">
      <GlobeIcon className="size-4 text-muted-foreground" />
      <ToggleGroup
        type="single"
        value={locale}
        onValueChange={(v) => {
          if (v) setLocale(v as Locale)
        }}
        size="sm"
      >
        <ToggleGroupItem value="ko" className="px-2 text-xs">
          한국어
        </ToggleGroupItem>
        <ToggleGroupItem value="en" className="px-2 text-xs">
          English
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

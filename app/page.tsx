"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { PlusIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { nanoid } from "nanoid"
import { useI18n } from "@/lib/i18n"
import { LocaleSwitcher } from "@/components/shared/locale-switcher"

export default function HomePage() {
  const router = useRouter()
  const { t } = useI18n()

  async function handleCreateStory() {
    const supabase = createClient()
    const slug = nanoid(10)

    const { data, error } = await supabase
      .from("stories")
      .insert({ title: "", slug })
      .select("id")
      .single()

    if (error || !data) return
    router.push(`/editor/${data.id}`)
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center justify-end px-6 py-4">
        <LocaleSwitcher />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-5xl font-bold tracking-tight">{t.home.title}</h1>
          <p className="max-w-md text-lg text-muted-foreground">
            {t.home.subtitle}
          </p>
        </div>

        <Button
          size="lg"
          className="gradient-primary px-8 py-6 text-base"
          onClick={handleCreateStory}
        >
          <PlusIcon data-icon="inline-start" />
          {t.home.createStory}
        </Button>
      </main>
    </div>
  )
}

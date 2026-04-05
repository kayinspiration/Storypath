import { ImageResponse } from "next/og"
import { createClient } from "@/lib/supabase/server"
import type { Story } from "@/lib/types"

export const runtime = "edge"
export const alt = "Storypath"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OGImage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data } = await supabase
    .from("stories")
    .select("title, description")
    .eq("slug", slug)
    .eq("is_published", true)
    .single()

  const story = data as Pick<Story, "title" | "description"> | null
  const title = story?.title ?? "Storypath"
  const description = story?.description ?? "인터랙티브 스토리를 경험하세요"

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #4648d4, #6063ee)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
            maxWidth: "80%",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "24px", opacity: 0.8 }}>Storypath</div>
          <div
            style={{
              fontSize: "52px",
              fontWeight: "bold",
              lineHeight: 1.2,
            }}
          >
            {title}
          </div>
          {description && (
            <div style={{ fontSize: "24px", opacity: 0.8 }}>
              {description}
            </div>
          )}
        </div>
      </div>
    ),
    { ...size }
  )
}

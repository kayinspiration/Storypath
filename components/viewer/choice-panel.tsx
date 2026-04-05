"use client"

import { Button } from "@/components/ui/button"
import type { ChoiceWithRelations } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ChoicePanelProps {
  choices: ChoiceWithRelations[]
  onChoose: (choice: ChoiceWithRelations) => void
  variant?: "default" | "chat" | "overlay"
}

export function ChoicePanel({
  choices,
  onChoose,
  variant = "default",
}: ChoicePanelProps) {
  if (choices.length === 0) return null

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        variant === "overlay" && "absolute inset-x-4 bottom-8",
        variant === "chat" && "px-4 pb-4"
      )}
    >
      {choices.map((choice) => (
        <Button
          key={choice.id}
          variant={variant === "overlay" ? "secondary" : "outline"}
          className={cn(
            "h-auto whitespace-normal py-3 text-left transition-transform active:scale-[0.98]",
            variant === "overlay" && "glass-panel backdrop-blur-md"
          )}
          onClick={() => onChoose(choice)}
        >
          {choice.text}
        </Button>
      ))}
    </div>
  )
}

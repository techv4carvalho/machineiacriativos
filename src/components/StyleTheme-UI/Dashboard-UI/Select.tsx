"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"
import { useClickAway } from "@/hooks/use-click-away"

export interface FluidOption {
  id: string
  label: string
}

interface FluidSelectProps {
  options: FluidOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function FluidSelect({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  className,
  disabled = false,
}: FluidSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  const selectedOption = options.find((opt) => opt.id === value) || null

  useClickAway(dropdownRef, () => setIsOpen(false))

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false)
    }
  }

  return (
    <div className={cn("relative z-[100]", className)} ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between bg-white/5 border border-white/10 text-white rounded-xl",
          "hover:bg-white/10",
          "focus:ring-0 focus:ring-brand-red focus:ring-offset-0 focus:outline-none",
          "transition-colors duration-200",
          "h-10 px-3",
          isOpen && "bg-white/10",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="truncate text-sm font-medium">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown 
          className={cn("w-4 h-4 text-gray-400 transition-transform duration-200", isOpen && "rotate-180")} 
        />
      </button>

      {isOpen && !disabled && (
        <div
          className="absolute left-0 right-0 top-full mt-2 w-full z-[100] origin-top animate-in fade-in slide-in-from-top-2 duration-200"
          onKeyDown={handleKeyDown}
        >
          <div className="w-full rounded-2xl border border-white/10 bg-neutral-900/95 backdrop-blur-xl p-1.5 shadow-xl">
            <div className="py-1 max-h-[280px] overflow-y-auto custom-scrollbar flex flex-col gap-0.5">
              {options.length === 0 && (
                <div className="px-4 py-2.5 text-sm text-gray-400 text-center">Nenhum item encontrado</div>
              )}
              {options.map((option) => {
                const isSelected = selectedOption?.id === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onChange(option.id)
                      setIsOpen(false)
                    }}
                    className={cn(
                      "flex w-full items-center px-3 h-[40px] text-sm rounded-xl transition-colors duration-150 text-left truncate",
                      isSelected
                        ? "text-white font-medium bg-white/10"
                        : "text-gray-400 hover:text-white hover:bg-white/5",
                    )}
                  >
                    <span className="truncate w-full">{option.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


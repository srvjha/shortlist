import {
  ArrowDownIcon,
  ArrowUpIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  XIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { move, newId, toggleBold } from './content-helpers'
import type { Bullet } from './content-helpers'

// ponytail: counts characters, not rendered width; about 100 fit on a line in most templates at 11pt.
const isLong = (text: string) => text.replaceAll('**', '').length > 200

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClick}
          aria-label={label}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function BulletsEditor({
  bullets,
  onChange,
}: {
  bullets: Bullet[]
  onChange: (bullets: Bullet[]) => void
}) {
  const update = (index: number, patch: Partial<Bullet>) =>
    onChange(
      bullets.map((bullet, i) =>
        i === index ? { ...bullet, ...patch } : bullet,
      ),
    )

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">
        Bullet points{' '}
        <span className="font-normal text-muted-foreground">
          Select words and press Ctrl+B (⌘B on Mac) to bold them. Write
          [words](https://…) to link them.
        </span>
      </p>
      {bullets.map((bullet, index) => {
        const actions = [
          {
            label: 'Move up',
            icon: <ArrowUpIcon />,
            run: () => onChange(move(bullets, index, -1)),
          },
          {
            label: 'Move down',
            icon: <ArrowDownIcon />,
            run: () => onChange(move(bullets, index, 1)),
          },
          {
            label: bullet.hidden ? 'Show on resume' : 'Hide from resume',
            icon: bullet.hidden ? <EyeOffIcon /> : <EyeIcon />,
            run: () => update(index, { hidden: !bullet.hidden }),
          },
          {
            label: 'Remove',
            icon: <XIcon />,
            run: () => onChange(bullets.filter((_, i) => i !== index)),
          },
        ]
        return (
          <div key={bullet.id} className="group flex items-start gap-1.5">
            <span className="mt-2.5 text-muted-foreground" aria-hidden="true">
              •
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Textarea
                aria-label={`Bullet ${index + 1}`}
                aria-describedby={
                  isLong(bullet.text) ? `${bullet.id}-long` : undefined
                }
                value={bullet.text}
                rows={2}
                placeholder="Built X using Y, which improved Z by N%"
                className={cn(
                  'min-h-0 resize-none field-sizing-content',
                  bullet.hidden && 'opacity-50',
                )}
                onChange={(event) =>
                  update(index, { text: event.target.value })
                }
                onKeyDown={(event) =>
                  toggleBold(event, (text) => update(index, { text }))
                }
              />
              {isLong(bullet.text) && (
                <p
                  id={`${bullet.id}-long`}
                  className="text-xs text-muted-foreground"
                >
                  About 3 lines on the page. Shorter bullets help it fit on one
                  page.
                </p>
              )}
            </div>
            <div className="flex shrink-0 opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 max-sm:hidden">
              {actions.map((action) => (
                <IconAction
                  key={action.label}
                  label={action.label}
                  onClick={action.run}
                >
                  {action.icon}
                </IconAction>
              ))}
            </div>
            {/* Four small buttons per bullet are too small to tap on a phone, so they share one menu. */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 shrink-0 sm:hidden"
                  aria-label={`Bullet ${index + 1} actions`}
                >
                  <EllipsisVerticalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {actions.map((action) => (
                  <DropdownMenuItem
                    key={action.label}
                    onSelect={action.run}
                    className="min-h-11"
                  >
                    {action.icon}
                    {action.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      })}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() =>
          onChange([...bullets, { id: newId(), text: '', hidden: false }])
        }
      >
        <PlusIcon data-icon="inline-start" />
        Add bullet
      </Button>
    </div>
  )
}

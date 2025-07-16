import * as React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { VentlyImage } from '@/components/vently-image'
import { OrganizationDTO } from '@/dal/dto/organization.dto'

interface OrganizationSwitcherDialogProps {
  open: boolean
  organizations: OrganizationDTO[]
  selectedOrganizationId?: string
  onSelect: (org: OrganizationDTO) => void
  onChange: (isOpen: boolean) => void
  onClose: () => void
  children: React.ReactNode
}

export function OrganizationSwitcherDialog({
  open,
  organizations,
  selectedOrganizationId,
  onSelect,
  onChange,
  onClose,
  children,
}: OrganizationSwitcherDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onChange}>
        <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md w-full bg-neutral-900 border-none rounded-lg">
        <DialogHeader>
          <DialogTitle>Switch Organization</DialogTitle>
          <DialogDescription>All the organizations you are a member of are shown below. Select the organization you would like to manage.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 py-4">
          {organizations.map(org => (
            <button
              key={org.id}
              type="button"
              disabled={selectedOrganizationId === org.id}
              className={cn(
                'flex flex-col items-center gap-2 p-3 rounded-xl border transition-colors focus:outline-none',
                selectedOrganizationId === org.id
                  ? 'border-primary bg-primary/10'
                  : 'border-muted hover:border-primary'
              )}
              onClick={() => onSelect(org)}
              aria-pressed={selectedOrganizationId === org.id}
            >
              <VentlyImage
                id={org.logo_url ?? ''}
                alt={org.name}
                className="w-14 h-14 object-contain rounded-full bg-white"
                width={56}
                height={56}
              />
              <span className="text-sm font-medium text-center truncate max-w-[6rem]">{org.name}</span>
            </button>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="w-full">
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

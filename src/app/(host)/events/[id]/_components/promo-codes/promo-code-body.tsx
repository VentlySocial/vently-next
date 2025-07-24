"use client"

export const dynamic = 'force-dynamic'

import * as React from "react"
import { useState } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { PromoCode, TicketTier } from "@/dal/dto/event.dto"
import { TicketTierDropdown, TicketTierSelection } from "./ticket-tier-dropdown"
import { useEffect } from "react"

export default function CouponBody({isNew, promoCode, ticketTiers, onPromoCodeUpdate}: {isNew: boolean, promoCode: PromoCode, ticketTiers: TicketTier[], onPromoCodeUpdate: (promoCode: PromoCode) => void}) {

    const getRandomPromoCodeName = () => {
        let code = ""
        for (let i = 0; i < 6; i++) {
            code += Math.random().toString(36).substring(2, 2)
        }
        return code
    }

    const generateTicketTierSelections = (ticketTiers: TicketTier[]) => {
        return ticketTiers.map((ticketTier) => ({
            id: ticketTier.id,
            name: ticketTier.name,
            isSelected: isNew ? false : promoCode.applicable_ticket_tier_ids?.includes(ticketTier.id!) ?? false
        }))
    }

    const handleTicketTierSelectionChange = (ticketTier: TicketTierSelection[]) => {
        setTicketTierSelections(ticketTier)
    }

  const [promoCodeLimitUses, setPromoCodeLimitUses] = useState((promoCode.max_uses ?? 0) > 0)
  const [promoCodeName, setPromoCodeName] = useState(isNew ? getRandomPromoCodeName() : promoCode.code)
  const [promoCodeType, setPromoCodeType] = useState(promoCode.discount_type)
  const [promoCodeValue, setPromoCodeValue] = useState(promoCode.discount_value)
  const [maxUses, setMaxUses] = useState(promoCode.max_uses ?? 0)
  
  const [ ticketTierSelections, setTicketTierSelections ] = useState(generateTicketTierSelections(ticketTiers))


  useEffect(() => {
    onPromoCodeUpdate({
        ...promoCode,
        code: promoCodeName,
        discount_type: promoCodeType,
        discount_value: promoCodeValue,
        max_uses: promoCodeLimitUses ? maxUses : 0,
        applicable_ticket_tier_ids: ticketTierSelections.filter((t) => t.isSelected).map((t) => t.id!)
    })
  }, [promoCodeName, promoCodeType, promoCodeValue, promoCodeLimitUses, maxUses, ticketTierSelections, promoCode, onPromoCodeUpdate])

  return (
    <div className="w-full p-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="promo-code-name" className="text-sm font-medium">
            Promo Code Name
          </Label>
          <Input id="promo-code-name" value={promoCodeName} onChange={(e) => setPromoCodeName(e.target.value)} placeholder="ABHX99" />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="promo-type" className="text-sm font-medium">
              Promo Type
            </Label>
            <Select value={promoCodeType} onValueChange={(value) => setPromoCodeType(value as 'percentage' | 'fixed_amount')}>
              <SelectTrigger id="promo-type" className="w-full">
                <SelectValue placeholder="Select Promo Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">% off</SelectItem>
                <SelectItem value="fixed_amount">Fixed amount off</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-base">{promoCodeType === 'percentage' ? '' : '$'}</p>
            <Input type={promoCodeType === 'percentage' ? 'number' : 'currency'} value={promoCodeValue} onChange={(e) => setPromoCodeValue(Number(e.target.value))} id="promo-value" placeholder="15" className="w-20" />
            <p className="text-base">{promoCodeType === 'percentage' ? '% off' : 'off'}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="limit-uses-switch" className="text-sm font-medium">
              Limit Uses
            </Label>
            <Switch 
              id="limit-uses-switch"
              value={promoCodeLimitUses ? 'true' : 'false'}
              onCheckedChange={setPromoCodeLimitUses}
            />
          </div>
          {promoCodeLimitUses && (
            <div className="flex flex-col gap-2">
              <Input id="max-uses" value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} placeholder="1" type="number" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="redeemable-for" className="text-sm font-medium">
            Redeemable for
          </Label>
          { ticketTiers.length > 0 && (
            <TicketTierDropdown selectedTicketTiers={ticketTierSelections} setSelectedTicketTiers={handleTicketTierSelectionChange} />
          )}
          { ticketTiers.length === 0 && (
            <p className="text-sm text-neutral-400">
              No ticket tiers
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

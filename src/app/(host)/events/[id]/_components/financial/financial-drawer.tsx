"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { TransactionInfo } from "../../page";
import { getImageUrl } from "@/lib/images";



interface CheckInDrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  transaction?: TransactionInfo;
}
const getInitials = (name: string) => {
    if (
      name.length > 0
    ) {
      return name.charAt(0) + name.charAt(1);
    }
    if (name.length > 1) {
      return name.charAt(0) + name.charAt(1);
    }
    if (name.length > 0) {
      return name.charAt(0);
    }
    return 'U';
  };

export default function FinancialDrawer({ open = true, onOpenChange, transaction }: CheckInDrawerProps) {


  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-neutral-900 border-neutral-800 text-white max-w-md mx-auto">
        {/* Header */}
        <SheetHeader className="pb-6">
            
          <div className="flex items-center justify-between">
          <SheetTitle>Transaction Details</SheetTitle>
          </div>
        </SheetHeader>
        
        <div className="px-6 space-y-6">
          {/* Buyer Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
            <Avatar className='cursor-pointer w-[32px] h-[32px]'>
          <AvatarImage className='rounded-full w-[32px] h-[32px]'
            src={
              transaction?.user.profile_photo_id
                ? getImageUrl(transaction?.user.profile_photo_id)
                : undefined
            }
            width={32}
            height={32}
          />
          <AvatarFallback><div className="w-[32px] h-[32px] rounded-full bg-purple-500 text-5xl flex items-center justify-center">{getInitials(transaction?.user.first_name ?? '').toUpperCase()}</div></AvatarFallback>
        </Avatar>
              <div className="flex flex-col">
                <span className="font-semibold text-neutral-50">{transaction?.user.first_name} {transaction?.user.last_name}</span>
                <span className="text-sm text-neutral-400">{transaction?.user.phone_number}</span>
              </div>
            </div>
            
            
            <Separator className="bg-white/[0.01]" />
          </div>



          {/* Transaction Details */}
          <div className="space-y-3">
            <div className="bg-neutral-800 rounded-2xl p-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-medium">Status:</span>
                  <span className="text-neutral-50">{transaction?.transaction.status}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-medium">Amount Paid:</span>
                  <span className="text-neutral-50">{transaction?.transaction.amount_paid} {transaction?.transaction.currency}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-medium">Tax Amount:</span>
                  <span className="text-neutral-50">{transaction?.transaction.tax_amount} {transaction?.transaction.currency}</span>
                </div>
                {transaction?.transaction.discount_amount !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 font-medium">Discount:</span>
                    <span className="text-neutral-50">{transaction.transaction.discount_amount} {transaction.transaction.currency}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-medium">Total Price:</span>
                  <span className="text-neutral-50">{transaction?.transaction.total_price} {transaction?.transaction.currency}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-medium">Date Completed:</span>
                  <span className="text-neutral-50">
                    {transaction?.transaction.date_completed
                      ? new Date(transaction?.transaction.date_completed).toLocaleString()
                      : 'N/A'}
                  </span>
                </div>
                {transaction?.transaction.date_refunded && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 font-medium">Date Refunded:</span>
                    <span className="text-neutral-50">
                      {new Date(transaction?.transaction.date_refunded).toLocaleString()}
                    </span>
                  </div>
                )}
                {transaction?.transaction.date_voided && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 font-medium">Date Voided:</span>
                    <span className="text-neutral-50">
                      {new Date(transaction?.transaction.date_voided).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <SheetFooter className="pt-6">
        {transaction?.transaction.status === 'completed_payment' && transaction?.transaction.amount_paid > 0 && (
          <button
            type="button"
            className="w-full inline-flex items-center justify-center rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-2 transition"
            // TODO: Implement refund logic here
            disabled={false}
          >
            Refund
          </button>
        )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
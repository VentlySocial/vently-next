import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getImageUrl } from "@/lib/images";
import { TransactionInfo } from "../../page";
import { TransactionStatus } from "@/dal/dto/transactions.dto";
import { Badge } from "@/components/ui/badge";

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

const getStatusText = (status: TransactionStatus) => {
  switch (status) {
    case TransactionStatus.PENDING:
      return 'Pending';
    case TransactionStatus.COMPLETED:
      return 'Completed';
    case TransactionStatus.FAILED:
      return 'Failed';
    case TransactionStatus.REFUNDED:
      return 'Refunded';
    case TransactionStatus.CANCELLED:
      return 'Cancelled';
    default:
      return status;
  }
};

export const FinancialRow = ({ transaction, onSelected }: { transaction: TransactionInfo, onSelected: (transaction: TransactionInfo) => void }) => {


  console.log(transaction);

  return (
  
    <tr className="justify-between p-4 border-b bg-card border-border cursor-pointer" onClick={() => onSelected(transaction)}>
      <td className="flex items-center gap-4 p-4">
      <div className='bg-purple-500 rounded-full w-[32px] h-[32px] flex items-center justify-center flex-row'>
        <Avatar className='cursor-pointer w-[32px] h-[32px]'>
          <AvatarImage className='rounded-full w-[32px] h-[32px]'
            src={
              transaction?.user.profile_photo_id !== undefined ? getImageUrl(transaction?.user.profile_photo_id) : undefined
            }
            width={32}
            height={32}
          />
          <AvatarFallback><div className="w-[32px] h-[32px] rounded-full bg-purple-500 flex items-center justify-center">{getInitials(transaction.user.first_name).toUpperCase()}</div></AvatarFallback>
        </Avatar>
      </div>
        <p className="text-base text-foreground">{transaction.user.first_name} {transaction.user.last_name}</p>
      </td>     
       <td className="items-center gap-2 p-4">
        <p className="text-base text-muted-foreground">{transaction.transaction.date_completed ? new Date(transaction.transaction.date_completed).toLocaleDateString() : 'N/A'}</p>
      </td>
      <td className="items-center gap-2 p-4">
        <p className="text-base text-muted-foreground"><Badge variant="secondary" className="text-xs">{getStatusText(transaction.transaction.status)}</Badge></p>
      </td>
      <td className="items-center gap-2 p-4">
        <p className="text-base text-muted-foreground">
          {transaction.transaction.amount_paid?.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) ?? '$0.00'}
        </p>
      </td>

      
    </tr>
  )
};  
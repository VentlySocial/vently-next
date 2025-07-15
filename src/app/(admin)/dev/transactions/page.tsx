import { Metadata } from "next";
export const dynamic = 'force-dynamic'

import { transactionService } from "@/dal/services/transaction-service";
import { TransactionStatus } from "@/dal/dto/transactions.dto";

export const metadata: Metadata = {
  title: "Vently :: Transactions Test",
  description: "Test and view transaction data for Vently.",
};

export default async function TransactionsTestPage() {
  try {
    // Get all transactions
    const allTransactions = await transactionService.findAll();
    
    // Get completed transactions
    const completedTransactions = await transactionService.getTransactionsByStatus(TransactionStatus.COMPLETED);
    
    // Get pending transactions
    const pendingTransactions = await transactionService.getTransactionsByStatus(TransactionStatus.PENDING);

    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold">Transaction Service Test</h1>
        
        <div className="grid gap-6">
          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">All Transactions ({allTransactions.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(allTransactions, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Completed Transactions ({completedTransactions.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(completedTransactions, null, 2)}
            </pre>
          </div>

          <div className="bg-neutral-900 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4">Pending Transactions ({pendingTransactions.length})</h2>
            <pre className="text-sm overflow-auto max-h-96 bg-neutral-800 p-4 rounded">
              {JSON.stringify(pendingTransactions, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-red-500">Error Loading Transactions</h1>
        <pre className="text-sm bg-red-900/20 p-4 rounded">
          {error instanceof Error ? error.message : 'Unknown error occurred'}
        </pre>
      </div>
    );
  }
} 
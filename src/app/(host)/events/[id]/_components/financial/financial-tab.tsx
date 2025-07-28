'use client';

export const dynamic = 'force-dynamic';

import * as React from 'react';
import FinancialDrawer from './financial-drawer';
import { useState } from 'react';

import { FinancialRow } from './financial-row';
import { TransactionInfo } from '../../page';





export default function FinancialTab({
  transactions,
}: {
  transactions: TransactionInfo[];
}) {
 
  const [selectedTransaction, setSelectedTransaction] = useState<
    TransactionInfo | undefined
  >(undefined);


if (transactions.length === 0) {
  return (
    <div className="flex flex-col items-center justify-center min-h-64 py-16">
      <p className="text-3xl text-center text-muted-foreground">This event has no transactions yet.</p>
    </div>
  )
}

console.log(transactions);

  return (
    <>
    <style>
      {`
        table tr td, table tr th {
          padding: 10px;
        }
      `}
    </style>
      <div className='bg-background text-foreground p-6 flex flex-col gap-6 w-full'>
        <main className='w-full'>
          <table className='w-full' cellPadding={4}>
            <thead className='p-4 bg-primary-foreground rounded-t-md border-b border-border w-full'>
              <tr>
              <th className='text-left p-4 text-sm font-semibold text-muted-foreground'>
                Name
              </th>
              <th className='text-left p-4 text-sm font-semibold text-muted-foreground'>
                Date
              </th>
              <th className='text-left p-4 text-sm font-semibold text-muted-foreground'>
                Status
              </th>
              <th className='text-left p-4 text-sm font-semibold text-muted-foreground'>
                Amount
              </th></tr>
            </thead>
            <tbody>
              {transactions.map((transaction, index) => (
               <FinancialRow
                  key={index}
                  transaction={transaction}
                  onSelected={setSelectedTransaction}
                />
              ))}
            </tbody>
          </table>
        </main>
      </div>
      <FinancialDrawer
        open={!!selectedTransaction}
        onOpenChange={() => setSelectedTransaction(undefined)}
        transaction={selectedTransaction}
      />
    </>
  );
}

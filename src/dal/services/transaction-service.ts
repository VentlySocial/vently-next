import 'server-only'

import { TransactionModel, TransactionDocument, TransactionDocumentToDTO, TransactionDTOToTransactionDocument } from '@/infrastructure/mongodb/models/transaction';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { Transaction, TransactionStatus } from '../dto/transactions.dto';
import { toMongooseId } from '../../infrastructure/mongodb/utils/mongooseId';
import { TZDate } from '@/lib/tz-date';

export class TransactionService extends BaseService<Transaction, TransactionDocument, typeof TransactionDocumentToDTO, typeof TransactionDTOToTransactionDocument> {

    constructor() {
        super(TransactionModel, TransactionDocumentToDTO, TransactionDTOToTransactionDocument);
    }

    /**
     * Create a new transaction
     * @param transactionData - The transaction data to create
     * @returns The created transaction
     */
    async createTransaction(transactionData: Transaction): Promise<Transaction> {
        try {
            const transaction = await this.create(transactionData);
            return transaction;
        } catch (error) {
            console.error('Failed to create transaction:', error);
            throw new ServiceError('Failed to create transaction');
        }
    }

    /**
     * Get a transaction by ID
     * @param transactionId - The ID of the transaction to find
     * @returns The transaction found or null
     */
    async getTransactionById(transactionId: string): Promise<Transaction | null> {
        try {
            const transaction = await this.findById(transactionId);
            return transaction;
        } catch (error) {
            console.error('Failed to get transaction by ID:', error);
            throw new ServiceError('Failed to get transaction by ID');
        }
    }

    /**
     * Get all transactions for an organization
     * @param organizationId - The ID of the organization
     * @returns Array of transactions for the organization
     */
    async getTransactionsByOrganization(organizationId: string): Promise<Transaction[]> {
        try {
            const transactions = await this.find({ organization_id: toMongooseId(organizationId) });
            return transactions;
        } catch (error) {
            console.error('Failed to get transactions by organization:', error);
            throw new ServiceError('Failed to get transactions by organization');
        }
    }

    /**
     * Get all transactions for an attendee
     * @param attendeeId - The ID of the attendee
     * @returns Array of transactions for the attendee
     */
    async getTransactionsByAttendee(attendeeId: string): Promise<Transaction[]> {
        try {
            const transactions = await this.find({ attendee_id: toMongooseId(attendeeId) });
            return transactions;
        } catch (error) {
            console.error('Failed to get transactions by attendee:', error);
            throw new ServiceError('Failed to get transactions by attendee');
        }
    }

    /**
     * Get all transactions for an event
     * @param eventId - The ID of the event
     * @returns Array of transactions for the event
     */
    async getTransactionsByEvent(eventId: string): Promise<Transaction[]> {
        try {
            const transactions = await this.find({ event_id: toMongooseId(eventId) });
            return transactions;
        } catch (error) {
            console.error('Failed to get transactions by event:', error);
            throw new ServiceError('Failed to get transactions by event');
        }
    }

    /**
     * Get transactions by status
     * @param status - The transaction status to filter by
     * @returns Array of transactions with the specified status
     */
    async getTransactionsByStatus(status: TransactionStatus): Promise<Transaction[]> {
        try {
            const transactions = await this.find({ status });
            return transactions;
        } catch (error) {
            console.error('Failed to get transactions by status:', error);
            throw new ServiceError('Failed to get transactions by status');
        }
    }

    /**
     * Update transaction status
     * @param transactionId - The ID of the transaction to update
     * @param status - The new status
     * @param additionalData - Additional data to update (like dates)
     * @returns The updated transaction
     */
    async updateTransactionStatus(
        transactionId: string, 
        status: TransactionStatus, 
        additionalData: Partial<Transaction> = {}
    ): Promise<Transaction> {
        try {
            const updateData: Partial<Transaction> = { status, ...additionalData };
            
            // Set appropriate dates based on status
            const now = TZDate.now().toDate();
            switch (status) {
                case TransactionStatus.COMPLETED:
                    updateData.date_completed = now;
                    break;
                case TransactionStatus.REFUNDED:
                    updateData.date_refunded = now;
                    break;
                case TransactionStatus.VOIDED:
                    updateData.date_voided = now;
                    break;
            }

            const transaction = await this.model.findByIdAndUpdate(
                toMongooseId(transactionId),
                { $set: updateData },
                { new: true }
            );

            if (!transaction) {
                throw new ServiceError('Transaction not found');
            }

            return this.toDTO(transaction);
        } catch (error) {
            console.error('Failed to update transaction status:', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to update transaction status');
        }
    }

    /**
     * Process a refund for a transaction
     * @param transactionId - The ID of the transaction to refund
     * @param refundAmount - The amount to refund (defaults to full amount)
     * @returns The updated transaction
     */
    async processRefund(transactionId: string, refundAmount?: number): Promise<Transaction> {
        try {
            const transaction = await this.findById(transactionId);
            if (!transaction) {
                throw new ServiceError('Transaction not found');
            }

            if (transaction.status !== TransactionStatus.COMPLETED) {
                throw new ServiceError('Transaction must be completed to process refund');
            }

            const amountToRefund = refundAmount || transaction.amount_paid;
            if (amountToRefund > transaction.amount_paid) {
                throw new ServiceError('Refund amount cannot exceed original payment amount');
            }

            const newRefundedAmount = transaction.amount_refunded + amountToRefund;
            const newStatus = newRefundedAmount >= transaction.amount_paid 
                ? TransactionStatus.REFUNDED 
                : TransactionStatus.COMPLETED;

            const updatedTransaction = await this.model.findByIdAndUpdate(
                toMongooseId(transactionId),
                {
                    $set: {
                        amount_refunded: newRefundedAmount,
                        status: newStatus,
                        date_refunded: TZDate.now().toDate()
                    }
                },
                { new: true }
            );

            if (!updatedTransaction) {
                throw new ServiceError('Failed to update transaction');
            }

            return this.toDTO(updatedTransaction);
        } catch (error) {
            console.error('Failed to process refund:', error);
            if (error instanceof ServiceError) {
                throw error;
            }
            throw new ServiceError('Failed to process refund');
        }
    }

    /**
     * Calculate total revenue for an organization
     * @param organizationId - The ID of the organization
     * @param status - Optional status filter (defaults to completed transactions)
     * @returns Total revenue amount
     */
    async calculateOrganizationRevenue(
        organizationId: string, 
        status: TransactionStatus = TransactionStatus.COMPLETED
    ): Promise<number> {
        try {
            const transactions = await this.find({ 
                organization_id: toMongooseId(organizationId),
                status 
            });

            const totalRevenue = transactions.reduce((sum, transaction) => {
                return sum + (transaction.amount_paid - transaction.amount_refunded);
            }, 0);

            return totalRevenue;
        } catch (error) {
            console.error('Failed to calculate organization revenue:', error);
            throw new ServiceError('Failed to calculate organization revenue');
        }
    }

    /**
     * Calculate total revenue for an event
     * @param eventId - The ID of the event
     * @param status - Optional status filter (defaults to completed transactions)
     * @returns Total revenue amount
     */
    async calculateEventRevenue(
        eventId: string, 
        status: TransactionStatus = TransactionStatus.COMPLETED
    ): Promise<number> {
        try {
            const transactions = await this.find({ 
                event_id: toMongooseId(eventId),
                status 
            });

            const totalRevenue = transactions.reduce((sum, transaction) => {
                return sum + (transaction.amount_paid - transaction.amount_refunded);
            }, 0);

            return totalRevenue;
        } catch (error) {
            console.error('Failed to calculate event revenue:', error);
            throw new ServiceError('Failed to calculate event revenue');
        }
    }

    /**
     * Get transaction statistics for an organization
     * @param organizationId - The ID of the organization
     * @returns Object with transaction statistics
     */
    async getOrganizationTransactionStats(organizationId: string): Promise<{
        totalTransactions: number;
        totalRevenue: number;
        totalRefunds: number;
        completedTransactions: number;
        pendingTransactions: number;
        failedTransactions: number;
    }> {
        try {
            const allTransactions = await this.find({ organization_id: toMongooseId(organizationId) });
            
            const stats = {
                totalTransactions: allTransactions.length,
                totalRevenue: 0,
                totalRefunds: 0,
                completedTransactions: 0,
                pendingTransactions: 0,
                failedTransactions: 0,
            };

            allTransactions.forEach(transaction => {
                stats.totalRevenue += transaction.amount_paid;
                stats.totalRefunds += transaction.amount_refunded;

                switch (transaction.status) {
                    case TransactionStatus.COMPLETED:
                        stats.completedTransactions++;
                        break;
                    case TransactionStatus.PENDING:
                    case TransactionStatus.PROCESSING:
                    case TransactionStatus.AUTHORIZED:
                        stats.pendingTransactions++;
                        break;
                    case TransactionStatus.FAILED:
                    case TransactionStatus.EXPIRED:
                    case TransactionStatus.CANCELLED:
                        stats.failedTransactions++;
                        break;
                }
            });

            return stats;
        } catch (error) {
            console.error('Failed to get organization transaction stats:', error);
            throw new ServiceError('Failed to get organization transaction stats');
        }
    }
}

// Export a singleton instance
export const transactionService = new TransactionService(); 

import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class WalletService {
    constructor(private prisma: PrismaService) { }

    async getBalance(userId: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const walletBalance = (user as any).walletBalance;
        // Convert Prisma Decimal to plain number for JSON serialization
        return {
            balance: walletBalance ? Number(walletBalance) : 0,
        };
    }

    async requestDeposit(userId: string, amount: number, proofUrl: string | null, tenantCode?: string) {
        let tenantId: string | null = null;

        if (tenantCode) {
            // Find tenant by subdomain or ID
            const tenant = await this.prisma.tenant.findFirst({
                where: {
                    OR: [
                        { subdomain: tenantCode.toLowerCase() },
                        { id: tenantCode }
                    ]
                }
            });
            if (!tenant) throw new BadRequestException('كود المدرس غير صحيح');
            tenantId = tenant.id;
        } else {
            // Fallback to student's own tenantId if they are using subdomains
            const user = await this.prisma.user.findUnique({ where: { id: userId } });
            tenantId = user?.tenantId || null;
        }

        return (this.prisma as any).walletTransaction.create({
            data: {
                userId,
                tenantId,
                amount,
                type: 'DEPOSIT',
                status: 'PENDING',
                proofUrl,
            },
            include: { user: false },
        });
    }

    async getTransactions(userId: string) {
        return (this.prisma as any).walletTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    // Admin: Get all requests (Pending & History)
    async getPendingRequests(userPayload: any) {
        console.log('getPendingRequests called with user payload:', userPayload);

        // Always fetch user from DB to ensure fresh role and tenantId (fixes cached JWT issues)
        const user = await this.prisma.user.findUnique({ where: { id: userPayload.userId } });
        if (!user) throw new BadRequestException('User not found');

        // Build where clause
        const where: any = { type: 'DEPOSIT' };

        if (user.role !== 'SUPER_ADMIN') {
            // If teacher has no tenantId, force zero results
            if (!user.tenantId) {
                where.id = 'NO_RESULTS_PLACEHOLDER';
            } else {
                // DOUBLE FILTER:
                // 1) The transaction itself must have the teacher's tenantId
                // 2) The student who made the request must ALSO belong to the same tenant
                // This prevents old/orphaned transactions from leaking into other teachers' views
                where.tenantId = user.tenantId;
                where.user = {
                    tenantId: user.tenantId,
                };
            }
        }

        console.log('Querying with where:', JSON.stringify(where, null, 2));

        const results = await (this.prisma as any).walletTransaction.findMany({
            where,
            include: {
                user: {
                    select: { id: true, name: true, email: true, phone: true }
                },
                tenant: {
                    select: { name: true, subdomain: true } // Include so the frontend knows whose transaction this is
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        console.log(`Found requests: ${results.length} for user role: ${user.role} and tenant: ${user.tenantId}`);
        return results;
    }



    async approveRequest(requestId: string) {
        const transaction = await (this.prisma as any).walletTransaction.findUnique({ where: { id: requestId } });
        if (!transaction || transaction.status !== 'PENDING') {
            throw new BadRequestException('Invalid or already processed request');
        }

        // Update Transaction Schema status
        await (this.prisma as any).walletTransaction.update({
            where: { id: requestId },
            data: { status: 'APPROVED' },
        });

        // Update User Balance
        await this.prisma.user.update({
            where: { id: transaction.userId },
            data: { walletBalance: { increment: transaction.amount } } as any,
        });

        return { message: 'Wallet credited successfully' };
    }

    async rejectRequest(requestId: string, reason: string) {
        await (this.prisma as any).walletTransaction.update({
            where: { id: requestId },
            data: { status: 'REJECTED', adminNote: reason },
        });
        return { message: 'Request rejected' };
    }

    async payForCourse(userId: string, courseId: string) {
        console.log(`[Wallet.pay] userId=${userId}, courseId=${courseId}`);
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const course = await this.prisma.course.findUnique({ where: { id: courseId } });

        if (!course) throw new BadRequestException('Course not found');
        if (!user) throw new BadRequestException('User not found');

        // Convert Prisma Decimal to Number for comparison (CRITICAL BUG FIX)
        const userBalance = Number((user as any).walletBalance ?? 0);
        const coursePrice = Number(course.price ?? 0);

        if (userBalance < coursePrice) {
            throw new BadRequestException(
                `رصيد غير كافٍ. رصيدك: ${userBalance} ج.م، سعر الكورس: ${coursePrice} ج.م`
            );
        }

        // Check if already enrolled
        const existing = await this.prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId } }
        });
        if (existing) throw new BadRequestException('أنت مسجّل بالفعل في هذا الكورس');

        // Deduct Balance
        await this.prisma.user.update({
            where: { id: userId },
            data: { walletBalance: { decrement: coursePrice } } as any,
        });

        // Create Purchase Transaction
        await (this.prisma as any).walletTransaction.create({
            data: {
                userId,
                amount: coursePrice,
                type: 'PURCHASE',
                status: 'APPROVED',
                courseId,
            },
        });

        // Enroll User
        await this.prisma.enrollment.create({
            data: {
                userId,
                courseId,
            },
        });

        return { message: 'تم الشراء بنجاح' };
    }

    async payForCoursePart(userId: string, courseId: string, partId: string) {
        console.log(`[Wallet.payForCoursePart] userId=${userId}, courseId=${courseId}, partId=${partId}`);
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const part = await this.prisma.coursePart.findUnique({ where: { id: partId, courseId } });

        if (!part) throw new BadRequestException('Course part not found');
        if (!user) throw new BadRequestException('User not found');

        const userBalance = Number((user as any).walletBalance ?? 0);
        const partPrice = Number(part.price ?? 0);

        if (userBalance < partPrice) {
            throw new BadRequestException(
                `رصيد غير كافٍ. رصيدك: ${userBalance} ج.م، سعر الشهر/الوحدة: ${partPrice} ج.م`
            );
        }

        const existing = await this.prisma.partEnrollment.findUnique({
            where: { userId_partId: { userId, partId } }
        });
        if (existing) throw new BadRequestException('أنت مسجّل بالفعل في هذا الشهر/الوحدة');

        // Deduct Balance
        await this.prisma.user.update({
            where: { id: userId },
            data: { walletBalance: { decrement: partPrice } } as any,
        });

        // Create Purchase Transaction
        await (this.prisma as any).walletTransaction.create({
            data: {
                userId,
                amount: partPrice,
                type: 'PURCHASE',
                status: 'APPROVED',
                courseId,
                coursePartId: partId,
            },
        });

        // Enroll User in Part
        await this.prisma.partEnrollment.create({
            data: {
                userId,
                partId,
            },
        });
        
        return { message: 'تم شراء الشهر بنجاح' };
    }

    async payForNote(userId: string, noteId: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const note = await this.prisma.note.findUnique({ where: { id: noteId } });

        if (!note) throw new BadRequestException('المذكرة غير موجودة');
        if (!user) throw new BadRequestException('المستخدم غير موجود');

        const userBalance = Number((user as any).walletBalance ?? 0);
        const notePrice = Number(note.price ?? 0);

        if (userBalance < notePrice) {
            throw new BadRequestException(
                `رصيد غير كافٍ. رصيدك: ${userBalance} ج.م، سعر المذكرة: ${notePrice} ج.م`
            );
        }

        const existing = await this.prisma.notePurchase.findUnique({
            where: { userId_noteId: { userId, noteId } }
        });
        if (existing) throw new BadRequestException('أنت تمتلك هذه المذكرة بالفعل');

        // Deduct Balance
        await this.prisma.user.update({
            where: { id: userId },
            data: { walletBalance: { decrement: notePrice } } as any,
        });

        // Create Purchase Transaction
        await (this.prisma as any).walletTransaction.create({
            data: {
                userId,
                amount: notePrice,
                type: 'PURCHASE',
                status: 'APPROVED',
                noteId,
            },
        });

        // Add to NotePurchases
        await this.prisma.notePurchase.create({
            data: {
                userId,
                noteId,
                pricePaid: notePrice
            },
        });

        return { message: 'تم شراء المذكرة بنجاح' };
    }

    /**
     * Admin: Directly credit a student wallet (no proof/transaction request needed)
     */
    async adminCredit(adminUser: any, targetUserId: string, amount: number) {
        if (adminUser.role !== 'SUPER_ADMIN' && adminUser.role !== 'ADMIN' && adminUser.role !== 'TEACHER') {
            throw new BadRequestException('ليس لديك صلاحية تنفيذ هذا الإجراء');
        }
        if (!targetUserId || !amount || amount <= 0) {
            throw new BadRequestException('بيانات غير صحيحة');
        }

        const target = await this.prisma.user.findUnique({ where: { id: targetUserId } });
        if (!target) throw new BadRequestException('الطالب غير موجود');

        // Add balance directly
        await this.prisma.user.update({
            where: { id: targetUserId },
            data: { walletBalance: { increment: amount } } as any,
        });

        // Create APPROVED transaction record
        await (this.prisma as any).walletTransaction.create({
            data: {
                userId: targetUserId,
                amount,
                type: 'DEPOSIT',
                status: 'APPROVED',
                adminNote: `شحن مباشر من الأدمن (${adminUser.username})`,
            },
        });

        return { message: `تم شحن ${amount} ج.م لحساب ${target.name || target.email} بنجاح` };
    }


    async setVodafoneCashNumber(userId: string, number: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new BadRequestException('User not found');
        if (!user.tenantId) throw new BadRequestException('User is not a tenant admin');

        await this.prisma.tenant.update({
            where: { id: user.tenantId },
            data: { vodafoneCashNumber: number } as any
        });

        return { message: 'تم تحديث الرقم بنجاح' };
    }

    async getVodafoneCashNumber(tenantId?: string) {
        if (!tenantId) {
            const tenant = await this.prisma.tenant.findFirst();
            return { number: (tenant as any)?.vodafoneCashNumber || '', code: (tenant as any)?.subdomain || '' };
        }

        const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
        return { number: (tenant as any)?.vodafoneCashNumber || '', code: (tenant as any)?.subdomain || '' };
    }

    /**
     * SUPER_ADMIN only: Delete a specific wallet transaction
     */
    async deleteRequest(userPayload: any, requestId: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userPayload.userId } });
        if (!user || user.role !== 'SUPER_ADMIN') {
            throw new BadRequestException('غير مصرح – هذه العملية للأدمن الرئيسي فقط');
        }
        await (this.prisma as any).walletTransaction.delete({ where: { id: requestId } });
        return { message: 'تم حذف الطلب بنجاح' };
    }

    /**
     * SUPER_ADMIN only: Delete orphaned/invalid wallet transactions:
     * - Transactions with tenantId = null
     * - Transactions where the student's tenantId doesn't match the transaction's tenantId
     */
    async cleanupOrphanTransactions(userPayload: any) {
        const user = await this.prisma.user.findUnique({ where: { id: userPayload.userId } });
        if (!user || user.role !== 'SUPER_ADMIN') {
            throw new BadRequestException('غير مصرح – هذه العملية للأدمن الرئيسي فقط');
        }

        // 1. Delete transactions with no tenantId
        const noTenant = await (this.prisma as any).walletTransaction.deleteMany({
            where: {
                type: 'DEPOSIT',
                tenantId: null,
            }
        });

        // 2. Delete transactions where student's tenantId doesn't match transaction tenantId
        // We do this via raw query since Prisma doesn't support cross-field joins in deleteMany
        const allDeposits = await (this.prisma as any).walletTransaction.findMany({
            where: { type: 'DEPOSIT', tenantId: { not: null } },
            include: { user: { select: { tenantId: true } } }
        });

        const mismatchedIds = allDeposits
            .filter((tx: any) => tx.user?.tenantId !== tx.tenantId)
            .map((tx: any) => tx.id);

        let mismatchDeleted = { count: 0 };
        if (mismatchedIds.length > 0) {
            mismatchDeleted = await (this.prisma as any).walletTransaction.deleteMany({
                where: { id: { in: mismatchedIds } }
            });
        }

        return {
            message: 'تم تنظيف البيانات القديمة الغلط',
            deletedNoTenant: noTenant.count,
            deletedMismatched: mismatchDeleted.count,
            total: noTenant.count + mismatchDeleted.count,
        };
    }


    async createFawaterkInvoice(amount: string, userId: string) {
        const apiKey = process.env.FAWATERK_API_KEY || 'e8af67097ee0a1e444610a1fcf74ec495e18712603afdb5cbf';
        const baseUrl = 'https://www.alshateracademy.com';

        // Fetch user info for the invoice (including tenantId)
        const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, phone: true, tenantId: true } });
        const nameParts = (user?.name || 'Student User').split(' ');
        const firstName = nameParts[0] || 'Student';
        const lastName = nameParts.slice(1).join(' ') || 'User';

        const body = JSON.stringify({
            payment_method_id: 1,
            cartTotal: amount,
            currency: 'EGP',
            customer: {
                first_name: firstName,
                last_name: lastName,
                email: user?.email || 'student@alshateracademy.com',
                phone: user?.phone || '01000000000',
            },
            cartItems: [{ name: 'شحن رصيد محفظة الطالب', price: amount, quantity: '1' }],
            redirectionUrls: {
                successUrl: `${baseUrl}/student/wallet?payment=success&amount=${amount}`,
                failUrl: `${baseUrl}/student/wallet?payment=failed`,
                pendingUrl: `${baseUrl}/student/wallet?payment=pending`,
            },
        });

        const response = await fetch('https://app.fawaterk.com/api/v2/createInvoiceLink', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body,
        });

        const data = await response.json() as any;
        if (data?.status === 'success' && data?.data?.url) {
            const invoiceId = data.data.invoiceId || data.data.invoice_id;
            // Save pending transaction with invoiceId to verify later in webhook
            await (this.prisma as any).walletTransaction.create({
                data: {
                    userId,
                    tenantId: user?.tenantId || null,
                    amount: parseFloat(amount),
                    type: 'DEPOSIT',
                    status: 'PENDING',
                    adminNote: `Fawaterk_Invoice_${invoiceId}`,
                }
            });
            return { paymentUrl: data.data.url, invoiceId };
        }
        throw new Error(data?.message || 'Failed to create Fawaterk invoice');
    }

    async handleFawaterkWebhook(body: any) {
        console.log('Fawaterk Webhook Received:', JSON.stringify(body));
        
        try {
            // Fawaterk typically sends invoice_id and invoice_status
            const invoiceId = body.invoice_id || body.invoiceId;
            const status = body.invoice_status || body.status;
            
            const isPaid = status === 'paid' || status === 'Paid' || status === 'PAID';

            if (invoiceId && isPaid) {
                // Find the pending transaction linked to this invoice
                const transaction = await (this.prisma as any).walletTransaction.findFirst({
                    where: { 
                        adminNote: `Fawaterk_Invoice_${invoiceId}`,
                        status: 'PENDING'
                    }
                });

                if (transaction) {
                    // Update transaction to APPROVED
                    await (this.prisma as any).walletTransaction.update({
                        where: { id: transaction.id },
                        data: { status: 'APPROVED' }
                    });

                    // Add balance to user
                    await this.prisma.user.update({
                        where: { id: transaction.userId },
                        data: { walletBalance: { increment: transaction.amount } } as any,
                    });
                    
                    console.log(`[Fawaterk Webhook] Successfully credited ${transaction.amount} EGP to user ${transaction.userId} for invoice ${invoiceId}`);
                } else {
                    console.log(`[Fawaterk Webhook] PENDING transaction for invoice ${invoiceId} not found or already processed.`);
                }
            }
        } catch (error) {
            console.error('[Fawaterk Webhook Error]:', error);
        }

        return { received: true };
    }
}

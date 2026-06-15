require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
    try {
        console.log('Searching for pending stuck Fawaterk transactions...');
        const transactions = await prisma.walletTransaction.findMany({
            where: {
                adminNote: 'Fawaterk_Invoice_undefined',
                status: 'PENDING',
                type: 'DEPOSIT'
            },
            include: {
                user: true
            }
        });

        if (transactions.length === 0) {
            console.log('No stuck pending Fawaterk transactions found.');
            return;
        }

        console.log(`Found ${transactions.length} stuck transaction(s):`);
        for (const tx of transactions) {
            console.log(`- Tx ID: ${tx.id}, User: ${tx.user.email}, Amount: ${tx.amount} EGP, Date: ${tx.createdAt}`);
            
            // Approve the transaction
            await prisma.walletTransaction.update({
                where: { id: tx.id },
                data: { status: 'APPROVED' }
            });

            // Credit the user's wallet
            await prisma.user.update({
                where: { id: tx.userId },
                data: { walletBalance: { increment: tx.amount } }
            });

            console.log(`  Successfully approved and credited ${tx.amount} EGP to ${tx.user.email}`);
        }
        console.log('Done processing all stuck transactions.');
    } catch (e) {
        console.error('Error during execution:', e);
    } finally {
        await prisma.$disconnect();
    }
}

run();


import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards, Request, UploadedFile, UseInterceptors } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

// Helper for file upload
const storage = diskStorage({
    destination: './uploads/receipts',
    filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        cb(null, `${randomName}${extname(file.originalname)}`);
    },
});

@Controller('wallet')
export class WalletController {
    constructor(private readonly walletService: WalletService) { }

    @Get('balance')
    @UseGuards(AuthGuard('jwt'))
    getBalance(@Request() req: any) {
        return this.walletService.getBalance(req.user.userId);
    }

    @Get('transactions')
    @UseGuards(AuthGuard('jwt'))
    getTransactions(@Request() req: any) {
        return this.walletService.getTransactions(req.user.userId);
    }

    // Admin/Teacher: Get all pending requests - filtered by tenant
    @Get('requests')
    @UseGuards(AuthGuard('jwt'))
    getPendingRequests(@Request() req: any) {
        return this.walletService.getPendingRequests(req.user);
    }

    @Post('deposit')
    @UseGuards(AuthGuard('jwt'))
    @UseInterceptors(FileInterceptor('proof', { storage }))
    requestDeposit(@Request() req: any, @Body('amount') amount: string, @Body('tenantCode') tenantCode: string, @UploadedFile() file: Express.Multer.File) {
        return this.walletService.requestDeposit(req.user.userId, parseFloat(amount), file ? `/uploads/receipts/${file.filename}` : null, tenantCode);
    }

    @Patch('approve/:id')
    @UseGuards(AuthGuard('jwt'))
    approveRequest(@Param('id') id: string) {
        return this.walletService.approveRequest(id);
    }

    @Patch('reject/:id')
    @UseGuards(AuthGuard('jwt'))
    rejectRequest(@Param('id') id: string, @Body('reason') reason: string) {
        return this.walletService.rejectRequest(id, reason);
    }

    @Post('pay')
    @UseGuards(AuthGuard('jwt'))
    payForCourse(@Request() req: any, @Body('courseId') courseId: string) {
        return this.walletService.payForCourse(req.user.userId, courseId);
    }

    @Post('pay-part')
    @UseGuards(AuthGuard('jwt'))
    payForCoursePart(@Request() req: any, @Body() body: { courseId: string; partId: string }) {
        return this.walletService.payForCoursePart(req.user.userId, body.courseId, body.partId);
    }

    @Post('pay-note')
    @UseGuards(AuthGuard('jwt'))
    payForNote(@Request() req: any, @Body() body: { noteId: string }) {
        return this.walletService.payForNote(req.user.userId, body.noteId);
    }

    @Post('fawaterk/pay')
    @UseGuards(AuthGuard('jwt'))
    createFawaterkInvoice(@Request() req: any, @Body('amount') amount: string) {
        return this.walletService.createFawaterkInvoice(amount, req.user.userId);
    }

    @Post('fawaterk/webhook')
    handleFawaterkWebhook(@Body() body: any) {
        return this.walletService.handleFawaterkWebhook(body);
    }

    /**
     * Admin only: Directly credit a student's wallet (no proof needed)
     * POST /wallet/admin-credit { userId, amount }
     */
    @Post('admin-credit')
    @UseGuards(AuthGuard('jwt'))
    adminCredit(@Request() req: any, @Body('userId') userId: string, @Body('amount') amount: number) {
        return this.walletService.adminCredit(req.user, userId, Number(amount));
    }

    // ⚠️ IMPORTANT: Keep /me route BEFORE the general /settings/vodafone route
    // NestJS/Express matches routes in registration order — specific must come first
    @Get('settings/vodafone/me')
    @UseGuards(AuthGuard('jwt'))
    async getMyVodafoneNumber(@Request() req: any) {
        const user = await this.walletService['prisma'].user.findUnique({ where: { id: req.user.userId } });
        return this.walletService.getVodafoneCashNumber(user?.tenantId || undefined);
    }

    @Post('settings/vodafone')
    @UseGuards(AuthGuard('jwt'))
    setVodafoneCashNumber(@Request() req: any, @Body('number') number: string) {
        return this.walletService.setVodafoneCashNumber(req.user.userId, number);
    }

    // Public endpoint — MUST come after /settings/vodafone/me
    @Get('settings/vodafone')
    getVodafoneCashNumber(@Request() req: any) {
        const tenantId = req.query?.tenantId;
        return this.walletService.getVodafoneCashNumber(tenantId);
    }

    /**
     * SUPER_ADMIN only: Delete a specific wallet transaction (for cleaning up bad data)
     */
    @Delete('requests/:id')
    @UseGuards(AuthGuard('jwt'))
    deleteRequest(@Request() req: any, @Param('id') id: string) {
        return this.walletService.deleteRequest(req.user, id);
    }

    /**
     * SUPER_ADMIN only: Clean up orphaned transactions (no tenantId or mismatched tenantId)
     * DELETE /wallet/admin/cleanup-orphans
     */
    @Delete('admin/cleanup-orphans')
    @UseGuards(AuthGuard('jwt'))
    cleanupOrphanTransactions(@Request() req: any) {
        return this.walletService.cleanupOrphanTransactions(req.user);
    }
}

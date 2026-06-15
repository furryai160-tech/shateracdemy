import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { NotesService } from './notes.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) {}

    @Post()
    @UseGuards(AuthGuard('jwt'))
    create(@Request() req: any, @Body() data: any) {
        const tenantId = req.user.role === 'SUPER_ADMIN' ? data.tenantId : req.user.tenantId;
        return this.notesService.create(data, tenantId);
    }

    @Get()
    @UseGuards(AuthGuard('jwt'))
    findAll(@Request() req: any) {
        if (req.user.role === 'SUPER_ADMIN') {
            return this.notesService.findAll();
        }
        return this.notesService.findAll(req.user.tenantId);
    }

    @Get('available')
    @UseGuards(AuthGuard('jwt'))
    findAvailable(@Query('tenantId') tenantId: string, @Request() req: any) {
        const targetTenant = tenantId || req.user.tenantId;
        const gradeLevel = req.user.gradeLevel;
        return this.notesService.findAvailableNotes(targetTenant, gradeLevel);
    }

    @Get('my-purchases')
    @UseGuards(AuthGuard('jwt'))
    getMyPurchases(@Request() req: any) {
        return this.notesService.getMyPurchasedNotes(req.user.userId);
    }

    @Get(':id')
    @UseGuards(AuthGuard('jwt'))
    findOne(@Param('id') id: string) {
        return this.notesService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(AuthGuard('jwt'))
    update(@Param('id') id: string, @Body() data: any) {
        return this.notesService.update(id, data);
    }

    @Delete(':id')
    @UseGuards(AuthGuard('jwt'))
    remove(@Param('id') id: string) {
        return this.notesService.remove(id);
    }
}

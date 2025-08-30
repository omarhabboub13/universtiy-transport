import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { VoteService } from './vote.service';
import { CreateVoteDto } from './DTO/create-vote.dto';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { RolesGuard } from 'src/auth/admin.guard';
import { CurrentUser } from 'src/auth/decorator/currentuser.decorator';

@Controller('vote')
export class VoteController {
  constructor(private readonly voteService: VoteService) {}
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  createvote(
    @Body() body: CreateVoteDto,
    @CurrentUser() user: { id: string; name: string },
  ) {
    return this.voteService.createvote(body, user.id);
  }

  @Get()
  fetchAllvotes() {
    return this.voteService.fetchAllvotes();
  }

  @Delete(':id')
  deletevote(@Param('id') id: string) {
    return this.voteService.deletevote(id);
  }

  @Patch(':id')
  updatevote(@Param('id') id: string, @Body() updated: CreateVoteDto) {
    return this.voteService.updatevote(id, updated);
  }

  @Get('with-point-and-students')
  async getVotesWithPointAndStudents() {
    return this.voteService.getVotesWithDetails();
  }

  // Get Trip Bus Coords for one trip for one student
  @Get('gettripbuscoords')
  async gettripbuscoords(@CurrentUser() user: { id: string; name: string }) {
    return this.voteService.gettripbuscoords(user.id);
  }

  // New endpoint to delete all votes
  @Delete()
  async deleteAllVotes() {
    return this.voteService.deleteAllVotes();
  }

  @Get('getvotebystudentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getvotebystudentId(@CurrentUser() user: { id: string; name: string }) {
    return this.voteService.getvotebystudentId(user.id);
  }
}

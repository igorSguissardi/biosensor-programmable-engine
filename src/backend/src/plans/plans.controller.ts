import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PlansService } from './plans.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { QueryPlanDto } from './dto/query-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { CreatePlanItemDto } from './dto/create-plan-item.dto';
import { UpdatePlanItemDto } from './dto/update-plan-item.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';

@ApiTags('plans')
@ApiBearerAuth()
@Controller('plans')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new plan' })
  @ApiResponse({ status: 201, description: 'Plan successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreatePlanDto) {
    return this.plansService.create(user.id, dto);
  }

  @Post('with-items')
  @ApiOperation({ summary: 'Create a new plan with items' })
  @ApiResponse({
    status: 201,
    description: 'Plan with items successfully created',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  createWithItems(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreatePlanDto & { items: CreatePlanItemDto[] },
  ) {
    console.log(user.id, dto)
    return this.plansService.createWithItems(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all plans with pagination and filters' })
  @ApiResponse({ status: 200, description: 'Returns paginated list of plans' })
  findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryPlanDto,
  ) {
    return this.plansService.findAll(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get plan details including items' })
  @ApiResponse({ status: 200, description: 'Returns plan details with items' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.plansService.findOne(user.id, id);
  }

  @Get('current/active')
  @ApiOperation({ summary: 'Get the current active plan for a patient' })
  @ApiResponse({
    status: 200,
    description: 'Returns the current active plan for the patient',
  })
  @ApiResponse({ status: 404, description: 'Active plan not found' })
  findCurrentActive(
    @CurrentUser() user: CurrentUserPayload,
    @Query('patientId') patientId: string,
  ) {
    return this.plansService.findCurrentActive(user.id, patientId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update plan details (title or active status)' })
  @ApiResponse({ status: 200, description: 'Plan successfully updated' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdatePlanDto,
  ) {
    return this.plansService.update(user.id, id, dto);
  }

  @Post(':id/item')
  @ApiOperation({ summary: 'Add a new item to the plan' })
  @ApiResponse({ status: 201, description: 'Plan item successfully created' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  createItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') planId: string,
    @Body() dto: CreatePlanItemDto,
  ) {
    return this.plansService.createItem(user.id, planId, dto);
  }

  @Post(':id/items')
  @ApiOperation({ summary: 'Add multiple items to the plan' })
  @ApiResponse({ status: 201, description: 'Plan items successfully created' })
  @ApiResponse({ status: 404, description: 'Plan not found' })
  createItems(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') planId: string,
    @Body() dtos: CreatePlanItemDto[],
  ) {
    return this.plansService.createItems(user.id, planId, dtos);
  }

  @Patch(':id/items/:itemId')
  @ApiOperation({ summary: 'Update a plan item' })
  @ApiResponse({ status: 200, description: 'Plan item successfully updated' })
  @ApiResponse({ status: 404, description: 'Plan or item not found' })
  updateItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') planId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdatePlanItemDto,
  ) {
    return this.plansService.updateItem(user.id, planId, itemId, dto);
  }

  @Delete(':id/items/:itemId')
  @ApiOperation({ summary: 'Remove an item from the plan' })
  @ApiResponse({ status: 200, description: 'Plan item successfully deleted' })
  @ApiResponse({ status: 404, description: 'Plan or item not found' })
  removeItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') planId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.plansService.removeItem(user.id, planId, itemId);
  }
}

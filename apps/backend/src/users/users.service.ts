import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        subscriptions: true,
      },
    });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    if (
      dto.expectedSalaryMin != null &&
      dto.expectedSalaryMax != null &&
      dto.expectedSalaryMin > dto.expectedSalaryMax
    ) {
      throw new BadRequestException('Минимальная зарплата не может быть больше максимальной');
    }

    const profile = await this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        profession: dto.profession,
        targetRole: dto.targetRole,
        seniority: dto.seniority,
        country: dto.country,
        region: dto.region,
        salaryTarget: dto.salaryTarget,
        expectedSalaryMin: dto.expectedSalaryMin,
        expectedSalaryMax: dto.expectedSalaryMax,
        salaryCurrency: dto.salaryCurrency,
        salaryPeriod: dto.salaryPeriod,
        workFormat: dto.workFormat,
        skillsJson: dto.skills ?? [],
        language: dto.language ?? 'ru',
        goal: dto.goal,
      },
      update: {
        profession: dto.profession,
        targetRole: dto.targetRole,
        seniority: dto.seniority,
        country: dto.country,
        region: dto.region,
        salaryTarget: dto.salaryTarget,
        expectedSalaryMin: dto.expectedSalaryMin,
        expectedSalaryMax: dto.expectedSalaryMax,
        salaryCurrency: dto.salaryCurrency,
        salaryPeriod: dto.salaryPeriod,
        workFormat: dto.workFormat,
        skillsJson: dto.skills ?? undefined,
        language: dto.language,
        goal: dto.goal,
      },
    });

    return {
      ok: true,
      profile,
    };
  }
}

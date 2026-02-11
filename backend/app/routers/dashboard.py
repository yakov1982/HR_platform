from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.models import User, Vacancy, Candidate, Application, ApplicationStage
from app.schemas import DashboardStats
from app.auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    vac_result = await db.execute(select(func.count(Vacancy.id)))
    total_vacancies = vac_result.scalar() or 0

    active_result = await db.execute(select(func.count(Vacancy.id)).where(Vacancy.is_active == True))
    active_vacancies = active_result.scalar() or 0

    cand_result = await db.execute(select(func.count(Candidate.id)))
    total_candidates = cand_result.scalar() or 0

    app_result = await db.execute(select(func.count(Application.id)))
    total_applications = app_result.scalar() or 0

    stage_result = await db.execute(
        select(Application.stage, func.count(Application.id))
        .group_by(Application.stage)
    )
    applications_by_stage = {
        stage.value if hasattr(stage, "value") else str(stage): count
        for stage, count in stage_result.all()
    }

    for s in ApplicationStage:
        if s.value not in applications_by_stage:
            applications_by_stage[s.value] = 0

    return DashboardStats(
        total_vacancies=total_vacancies,
        active_vacancies=active_vacancies,
        total_candidates=total_candidates,
        total_applications=total_applications,
        applications_by_stage=applications_by_stage,
    )

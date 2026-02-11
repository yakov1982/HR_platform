from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import User, Application, Vacancy, Candidate, ApplicationStage
from app.schemas import ApplicationCreate, ApplicationUpdate, ApplicationResponse, ApplicationWithDetails
from app.auth import get_current_user

router = APIRouter(prefix="/api/applications", tags=["applications"])


@router.get("", response_model=list[ApplicationResponse])
async def list_applications(
    vacancy_id: Optional[int] = None,
    candidate_id: Optional[int] = None,
    stage: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Application).order_by(Application.created_at.desc())
    if vacancy_id:
        query = query.where(Application.vacancy_id == vacancy_id)
    if candidate_id:
        query = query.where(Application.candidate_id == candidate_id)
    if stage:
        query = query.where(Application.stage == stage)
    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def create_application(
    data: ApplicationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check vacancy exists
    vac_result = await db.execute(select(Vacancy).where(Vacancy.id == data.vacancy_id))
    if not vac_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Vacancy not found")
    # Check candidate exists
    cand_result = await db.execute(select(Candidate).where(Candidate.id == data.candidate_id))
    if not cand_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Candidate not found")

    stage_enum = ApplicationStage(data.stage) if data.stage else ApplicationStage.NEW
    application = Application(
        vacancy_id=data.vacancy_id,
        candidate_id=data.candidate_id,
        stage=stage_enum,
        cover_letter=data.cover_letter,
        notes=data.notes,
    )
    db.add(application)
    await db.flush()
    await db.refresh(application)
    return application


@router.get("/{application_id}", response_model=ApplicationWithDetails)
async def get_application(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Application)
        .options(selectinload(Application.vacancy), selectinload(Application.candidate))
        .where(Application.id == application_id)
    )
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return application


@router.put("/{application_id}", response_model=ApplicationResponse)
async def update_application(
    application_id: int,
    data: ApplicationUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Application).where(Application.id == application_id))
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if data.stage:
        application.stage = ApplicationStage(data.stage)
    if data.notes is not None:
        application.notes = data.notes
    await db.refresh(application)
    return application


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_application(
    application_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Application).where(Application.id == application_id))
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    await db.delete(application)

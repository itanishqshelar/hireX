from fastapi import APIRouter, HTTPException
from backend.models.schemas import Application, ApplicationStatus
from backend.services.supabase_client import get_supabase

router = APIRouter(prefix="/applications", tags=["applications"])


@router.get("/{user_id}", response_model=list[Application])
async def get_applications(user_id: str):
    sb = get_supabase()
    result = sb.table("applications").select("*").eq("user_id", user_id).execute()
    return result.data


@router.post("/", response_model=Application)
async def save_application(application: Application):
    sb = get_supabase()
    data = application.model_dump(exclude={"id"})
    data["job"] = data["job"]  # already a dict via model_dump
    result = sb.table("applications").insert(data).execute()
    return result.data[0]


@router.patch("/{application_id}/status")
async def update_status(application_id: str, status: ApplicationStatus):
    sb = get_supabase()
    result = (
        sb.table("applications")
        .update({"status": status.value})
        .eq("id", application_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(404, "Application not found")
    return result.data[0]


@router.delete("/{application_id}")
async def delete_application(application_id: str):
    sb = get_supabase()
    sb.table("applications").delete().eq("id", application_id).execute()
    return {"ok": True}

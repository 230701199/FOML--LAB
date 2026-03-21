import os
import tempfile
from typing import Any, Dict

from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from services.ml_service import predict, load_artifacts
from services.auth_service import router as auth_router, init_db as init_auth_db
from services.resume_service import generate_questions_from_resume


app = FastAPI(title="Interview Confidence Analyzer API")


# CORS configuration for frontend at localhost:3000
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event() -> None:
    """
    Load ML artifacts once when the application starts.
    """
    try:
        init_auth_db()
        load_artifacts()
    except Exception as exc:  # pragma: no cover - defensive
        # In production you might want to log this instead of raising,
        # but raising here makes failures obvious during deployment.
        raise RuntimeError(f"Failed to load ML artifacts: {exc}") from exc


def _validate_audio_file(file: UploadFile) -> None:
    """
    Basic validation for uploaded audio files.
    """
    allowed_extensions = (".wav", ".mp3", ".m4a", ".flac", ".ogg")
    filename = file.filename or ""
    ext = os.path.splitext(filename)[1].lower()

    is_audio_mime = (file.content_type or "").startswith("audio/")
    if not is_audio_mime and ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Please upload an audio file.",
        )


@app.post("/analyze")
async def analyze_audio(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Analyze an uploaded audio file and return confidence prediction.
    """
    _validate_audio_file(file)

    temp_path = None
    try:
        # Save uploaded file to a secure temporary location
        suffix = os.path.splitext(file.filename or "")[1] or ".wav"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            temp_path = tmp.name
            content = await file.read()
            tmp.write(content)

        # Run inference
        result = predict(temp_path)
        return result

    except HTTPException:
        # Re-raise FastAPI HTTP errors unchanged
        raise
    except Exception as exc:
        # Generic server-side error
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing audio file: {exc}",
        ) from exc
    finally:
        # Cleanup temp file and close upload file handle
        try:
            await file.close()
        except Exception:
            pass

        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                # If deletion fails, we don't want to crash the request
                pass


@app.post("/resume/questions")
async def resume_questions(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Accept a resume PDF and use Gemini to generate tailored interview questions.
    """
    filename = file.filename or ""
    ext = os.path.splitext(filename)[1].lower()
    if ext != ".pdf" and (file.content_type or "") != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a PDF resume.",
        )

    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            temp_path = tmp.name
            content = await file.read()
            tmp.write(content)

        print(f"[api] /resume/questions called - filename={file.filename!r} bytes={len(content)}")
        data = generate_questions_from_resume(temp_path)
        return data

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating questions from resume: {exc}",
        ) from exc
    finally:
        try:
            await file.close()
        except Exception:
            pass
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass


app.include_router(auth_router)


import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional

import google.generativeai as genai
from PyPDF2 import PdfReader


BACKEND_DIR = Path(__file__).resolve().parent.parent


def _load_api_key() -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY environment variable is not set. "
            "Please set it to your Google Gemini API key before starting the server."
        )
    return api_key

_CACHED_MODEL_NAME: Optional[str] = None
_CACHED_MODEL: Optional[genai.GenerativeModel] = None


def _pick_model_name() -> str:
    """
    Pick a valid Gemini model name for this account/SDK.

    The model IDs differ between accounts and SDK versions.
    We therefore list available models once and then choose the
    best candidate that exists.
    """
    # Candidate model names (with and without the "models/" prefix).
    candidates = [
        "models/gemini-1.5-flash",
        "gemini-1.5-flash",
        "models/gemini-1.5-flash-latest",
        "gemini-1.5-flash-latest",
        "models/gemini-1.5-pro",
        "gemini-1.5-pro",
        "models/gemini-1.0-pro",
        "gemini-1.0-pro",
    ]

    available = genai.list_models()
    available_names: List[str] = []
    for m in available:
        # `m` is typically an object with `.name`
        name = getattr(m, "name", None)
        if name:
            available_names.append(str(name))
        else:
            available_names.append(str(m))

    available_lower = {n.lower() for n in available_names}

    for cand in candidates:
        cand_lower = cand.lower()
        if cand_lower in available_lower:
            # Return the actual casing from available_names if possible.
            for n in available_names:
                if n.lower() == cand_lower:
                    return n

    # Heuristics: prefer 1.5 flash, then 1.5 pro, then any flash, then first.
    def _find_substring(substr: str) -> Optional[str]:
        for n in available_names:
            if substr in n.lower():
                return n
        return None

    picked = _find_substring("gemini-1.5-flash") or _find_substring("gemini-1.5-pro") or _find_substring(
        "flash"
    )
    if picked:
        return picked

    if available_names:
        return available_names[0]

    raise RuntimeError("Gemini model listing returned no models.")


def _configure_gemini() -> genai.GenerativeModel:
    global _CACHED_MODEL, _CACHED_MODEL_NAME

    if _CACHED_MODEL is not None and _CACHED_MODEL_NAME is not None:
        return _CACHED_MODEL

    api_key = _load_api_key()
    genai.configure(api_key=api_key)

    model_name = _pick_model_name()
    # Helps debugging when the API call fails or picks an unexpected model.
    print(f"[resume_service] Picked Gemini model: {model_name}")
    _CACHED_MODEL_NAME = model_name
    _CACHED_MODEL = genai.GenerativeModel(model_name)
    return _CACHED_MODEL


def _extract_text_from_pdf(file_path: str) -> str:
    reader = PdfReader(file_path)
    texts: List[str] = []
    for page in reader.pages:
        content = page.extract_text() or ""
        if content.strip():
            texts.append(content)
    if not texts:
        raise ValueError("Unable to extract any text from the uploaded resume PDF.")
    # Limit length to avoid excessively large prompts
    full_text = "\n\n".join(texts)
    return full_text[:20000]


def generate_questions_from_resume(file_path: str) -> Dict[str, Any]:
    """
    Use Gemini to interpret the resume and generate tailored interview questions.

    Returns a dict like:
    {
      "summary": "...",
      "focus_areas": ["...", "..."],
      "questions": ["...", "...", ...]
    }
    """
    resume_text = _extract_text_from_pdf(file_path)
    model = _configure_gemini()

    print("[resume_service] Generating questions from extracted resume text...")
    prompt = """
You are an expert technical interviewer.
Given the candidate's resume text below, generate targeted interview content.

Return ONLY valid JSON with the following structure:
{
  "summary": "1-2 sentence high-level summary of the candidate's background.",
  "focus_areas": ["area1", "area2", "area3"],
  "questions": [
    "First tailored interview question?",
    "Second tailored interview question?",
    "Third tailored interview question?",
    "Fourth tailored interview question?",
    "Fifth tailored interview question?"
  ]
}

Do NOT include any explanations outside of the JSON.

Resume:
\"\"\"%s\"\"\"
""" % resume_text

    response = model.generate_content(prompt)
    text = response.text if hasattr(response, "text") else str(response)

    # Gemini may sometimes wrap JSON in markdown fences; strip them if present.
    cleaned = text.strip()
    if cleaned.startswith("```"):
        # Remove leading ```json or ``` and trailing ```
        cleaned = cleaned.strip("`")
        # After stripping backticks, there may still be a 'json' prefix
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:].lstrip()

    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Failed to parse Gemini response as JSON: {exc}") from exc

    # Basic shape validation
    if not isinstance(data, dict):
        raise RuntimeError("Gemini response JSON is not an object.")
    if "questions" not in data or not isinstance(data["questions"], list):
        raise RuntimeError("Gemini response JSON missing 'questions' list.")

    return {
        "summary": data.get("summary", ""),
        "focus_areas": data.get("focus_areas", []),
        "questions": data["questions"],
    }


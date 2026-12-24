
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class StudentData(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    CGPA: float = Field(ge=0, le=10)
    Internships: int = Field(ge=0)
    Projects: int = Field(ge=0)
    workshops_certifications: int = Field(ge=0)
    AptitudeTestScore: int = Field(ge=0, le=100)
    SoftSkillsRating: float = Field(ge=0, le=5)
    ExtracurricularActivities: Literal["Yes", "No"]
    PlacementTraining: Literal["Yes", "No"]
    SSC_Marks: int = Field(ge=0, le=100)
    HSC_Marks: int = Field(ge=0, le=100)


from pydantic import BaseModel, ConfigDict
from typing import Literal


class StudentData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    CGPA: float
    Internships: int
    Projects: int
    workshops_certifications: int
    AptitudeTestScore: int
    SoftSkillsRating: float
    ExtracurricularActivities: Literal["Yes", "No"]
    PlacementTraining: Literal["Yes", "No"]
    SSC_Marks: int
    HSC_Marks: int

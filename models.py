from pydantic import BaseModel, Field
from typing import Optional

class PaperInsights(BaseModel):
    summary: str = Field(description="A concise summary of the paper's core contribution")
    key_arguments: list[str] = Field(description="The main claims or arguments the authors make")
    main_concepts: list[str] = Field(description="Key concepts, frameworks, or theories introduced or used")
    interesting_findings: list[str] = Field(description="Notable or surprising findings worth highlighting")
    methodology: Optional[str] = Field(description="How the research was conducted, if applicable")
    limitations: Optional[list[str]] = Field(description="Limitations acknowledged by the authors or apparent from the paper")
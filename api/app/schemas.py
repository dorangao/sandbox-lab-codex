from pydantic import BaseModel, Field


class NoteCreate(BaseModel):
    content: str = Field(min_length=1, max_length=280)


class NoteUpdate(BaseModel):
    content: str = Field(min_length=1, max_length=280)


class NoteOut(BaseModel):
    id: int
    content: str

    model_config = {"from_attributes": True}

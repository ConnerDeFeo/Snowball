from fastapi import APIRouter
from pydantic import BaseModel
from checklist.keys import new_id
from utils.dynamo import formulas_table

router = APIRouter()

class FormulaBody(BaseModel):
    name: str
    expression: str
    format: str
    refs: dict

def _shape(item: dict) -> dict:
    return {
        "id": item["formula_id"],
        "name": item["name"],
        "expression": item["expression"],
        "format": item["format"],
        "refs": item["refs"],
    }

@router.get("/formulas/{tckr}")
def list_formulas(tckr: str):
    return [_shape(item) for item in formulas_table.query(tckr.upper())]

@router.post("/formulas/{tckr}")
def create_formula(tckr: str, req: FormulaBody):
    formula_id = new_id()
    formulas_table.put(tckr.upper(), formula_id, **req.model_dump())
    return {"id": formula_id}

@router.patch("/formulas/{tckr}/{formula_id}")
def update_formula(tckr: str, formula_id: str, req: FormulaBody):
    formulas_table.put(tckr.upper(), formula_id, **req.model_dump())
    return {"status": "updated"}

@router.delete("/formulas/{tckr}/{formula_id}")
def delete_formula(tckr: str, formula_id: str):
    formulas_table.delete(tckr.upper(), formula_id)
    return {"status": "deleted"}

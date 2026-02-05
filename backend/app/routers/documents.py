"""Documents API (MongoDB) - flexible document storage."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from bson import ObjectId
from typing import Optional
import base64

from app.database import get_mongodb
from app.models.schemas import DocumentCreate, DocumentResponse

router = APIRouter(prefix="/documents", tags=["documents"])


def get_documents_collection(collection_name: str):
    """Get MongoDB collection by name."""
    db = get_mongodb()
    return db[collection_name]


def require_mongodb():
    """Check if MongoDB is available."""
    try:
        get_mongodb()
        return True
    except RuntimeError:
        return False


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    collection_name: str = Form("resumes"),
):
    """Upload a file to MongoDB."""
    if not require_mongodb():
        raise HTTPException(status_code=503, detail="MongoDB is not available. Document storage is disabled.")
    
    db = get_mongodb()
    col = db[collection_name]
    
    content = await file.read()
    
    doc = {
        "filename": file.filename,
        "content_type": file.content_type,
        "data": base64.b64encode(content).decode("utf-8"),
    }
    
    result = await col.insert_one(doc)
    return {"id": str(result.inserted_id), "filename": file.filename}


@router.get("/{collection_name}/{document_id}", response_model=DocumentResponse)
async def get_document(collection_name: str, document_id: str):
    """Get a document by ID from a collection."""
    if not require_mongodb():
        raise HTTPException(status_code=503, detail="MongoDB is not available. Document storage is disabled.")
    
    col = get_mongodb()[collection_name]
    try:
        oid = ObjectId(document_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid document ID")
    doc = await col.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentResponse(
        id=str(doc["_id"]),
        collection_name=collection_name,
        data=doc.get("data", doc),
    )


@router.get("/{collection_name}", response_model=list[DocumentResponse])
async def list_documents(collection_name: str, limit: int = 100):
    """List documents in a collection."""
    if not require_mongodb():
        raise HTTPException(status_code=503, detail="MongoDB is not available. Document storage is disabled.")
    
    col = get_mongodb()[collection_name]
    cursor = col.find().limit(limit)
    docs = []
    async for doc in cursor:
        docs.append(
            DocumentResponse(
                id=str(doc["_id"]),
                collection_name=collection_name,
                data=doc.get("data", doc),
            )
        )
    return docs


@router.get("/file/{collection_name}/{document_id}")
async def download_file(collection_name: str, document_id: str):
    """Download a file from MongoDB."""
    if not require_mongodb():
        raise HTTPException(status_code=503, detail="MongoDB is not available. Document storage is disabled.")
    
    col = get_mongodb()[collection_name]
    try:
        oid = ObjectId(document_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid document ID")
    
    doc = await col.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {
        "filename": doc.get("filename"),
        "content_type": doc.get("content_type"),
        "data": doc.get("data"),
    }


@router.post("", response_model=DocumentResponse, status_code=201)
async def create_document(payload: DocumentCreate):
    """Store a document in MongoDB (collection from payload)."""
    if not require_mongodb():
        raise HTTPException(status_code=503, detail="MongoDB is not available. Document storage is disabled.")
    
    db = get_mongodb()
    col = db[payload.collection_name]
    doc = {"data": payload.data}
    result = await col.insert_one(doc)
    return DocumentResponse(
        id=str(result.inserted_id),
        collection_name=payload.collection_name,
        data=payload.data,
    )

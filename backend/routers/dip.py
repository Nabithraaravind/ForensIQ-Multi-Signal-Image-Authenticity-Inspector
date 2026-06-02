"""DIP Lab API — CS3406 Digital Image Processing modules."""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from routers.auth import get_current_user
from services.dip.unit1_fundamentals import process_fundamentals
from services.dip.unit2_enhancement import process_enhancement
from services.dip.unit3_segmentation import process_segmentation
from services.dip.unit4_morphology import process_morphology
from services.dip.unit5_compression import process_compression

router = APIRouter()


async def _read_image(file: UploadFile) -> bytes:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")
    data = await file.read()
    if len(data) > 20 * 1024 * 1024:
        raise HTTPException(400, "Image too large (max 20MB)")
    return data


@router.get("/dip/catalog")
def dip_catalog(user: dict = Depends(get_current_user)):
    """List all DIP lab units and operations for CS3406."""
    return {
        "course": "CS3406 — Digital Image Processing Techniques",
        "units": [
            {
                "id": 1,
                "path": "/dip/fundamentals",
                "title": "Unit I — Image Fundamentals",
                "co": "CO1",
                "operations": ["auto — RGB/HSV channels, DFT, DCT"],
            },
            {
                "id": 2,
                "path": "/dip/enhancement",
                "title": "Unit II — Image Enhancement",
                "co": "CO2",
                "operations": [
                    "histogram",
                    "blur_gaussian",
                    "sharpen_laplacian",
                    "freq_ideal_low",
                    "freq_ideal_high",
                    "freq_butterworth_low",
                    "freq_gaussian_low",
                    "homomorphic",
                ],
            },
            {
                "id": 3,
                "path": "/dip/segmentation",
                "title": "Unit III — Image Segmentation",
                "co": "CO3",
                "operations": [
                    "canny",
                    "sobel",
                    "hough_lines",
                    "threshold_otsu",
                    "watershed",
                ],
            },
            {
                "id": 4,
                "path": "/dip/morphology",
                "title": "Unit IV — Morphological Processing",
                "co": "CO4",
                "operations": ["erosion", "dilation", "opening", "closing", "all"],
            },
            {
                "id": 5,
                "path": "/dip/compression",
                "title": "Unit V — Image Compression",
                "co": "CO5",
                "operations": ["huffman", "rle", "jpeg_sweep", "jpeg_single"],
            },
        ],
    }


@router.post("/dip/fundamentals")
async def dip_fundamentals(
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    try:
        return process_fundamentals(await _read_image(file))
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/dip/enhancement")
async def dip_enhancement(
    file: UploadFile = File(...),
    operation: str = Form("histogram"),
    d0: float = Form(40.0),
    user: dict = Depends(get_current_user),
):
    try:
        return process_enhancement(await _read_image(file), operation, d0=d0)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/dip/segmentation")
async def dip_segmentation(
    file: UploadFile = File(...),
    operation: str = Form("canny"),
    threshold: int = Form(127),
    canny_low: int = Form(50),
    canny_high: int = Form(150),
    user: dict = Depends(get_current_user),
):
    try:
        return process_segmentation(
            await _read_image(file),
            operation,
            threshold=threshold,
            canny_low=canny_low,
            canny_high=canny_high,
        )
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/dip/morphology")
async def dip_morphology(
    file: UploadFile = File(...),
    operation: str = Form("all"),
    kernel_size: int = Form(5),
    user: dict = Depends(get_current_user),
):
    try:
        return process_morphology(await _read_image(file), operation, kernel_size=kernel_size)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/dip/compression")
async def dip_compression(
    file: UploadFile = File(...),
    operation: str = Form("jpeg_sweep"),
    quality: int = Form(75),
    user: dict = Depends(get_current_user),
):
    try:
        return process_compression(await _read_image(file), operation, quality=quality)
    except ValueError as e:
        raise HTTPException(400, str(e))

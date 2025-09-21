'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, X } from 'lucide-react';

interface ProductImage {
    id?: string;
    url: string;
    alt: string;
    order?: number;
    isMain?: boolean;
}

interface ProductImageGalleryProps {
    images: ProductImage[];
    productName: string;
    className?: string;
}

export default function ProductImageGallery({
    images,
    productName,
    className = ''
}: ProductImageGalleryProps) {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
    const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);

    const mainImageRef = useRef<HTMLDivElement>(null);
    const zoomedImageRef = useRef<HTMLDivElement>(null);

    // Ensure we have at least one image
    const galleryImages = images.length > 0 ? images : [
        { url: '/placeholder-product.jpg', alt: `${productName} placeholder` }
    ];

    const currentImage = galleryImages[selectedImageIndex];

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isFullscreen) {
                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        goToPrevious();
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        goToNext();
                        break;
                    case 'Escape':
                        e.preventDefault();
                        setIsFullscreen(false);
                        setIsZoomed(false);
                        break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFullscreen, selectedImageIndex]);

    const goToPrevious = () => {
        setSelectedImageIndex((prev) =>
            prev === 0 ? galleryImages.length - 1 : prev - 1
        );
        setIsZoomed(false);
    };

    const goToNext = () => {
        setSelectedImageIndex((prev) =>
            prev === galleryImages.length - 1 ? 0 : prev + 1
        );
        setIsZoomed(false);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isZoomed || !mainImageRef.current) return;

        const rect = mainImageRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setZoomPosition({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
    };

    const handleMouseLeave = () => {
        setIsZoomed(false);
    };

    const toggleZoom = () => {
        setIsZoomed(!isZoomed);
    };

    const openFullscreen = () => {
        setIsFullscreen(true);
    };

    const closeFullscreen = () => {
        setIsFullscreen(false);
        setIsZoomed(false);
    };

    // Touch handlers for mobile swipe
    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null);
        setTouchStart({
            x: e.targetTouches[0].clientX,
            y: e.targetTouches[0].clientY,
        });
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        setTouchEnd({
            x: e.targetTouches[0].clientX,
            y: e.targetTouches[0].clientY,
        });
    };

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;

        const distanceX = touchStart.x - touchEnd.x;
        const distanceY = touchStart.y - touchEnd.y;
        const isLeftSwipe = distanceX > 50;
        const isRightSwipe = distanceX < -50;
        const isVerticalSwipe = Math.abs(distanceY) > Math.abs(distanceX);

        if (!isVerticalSwipe) {
            if (isLeftSwipe) {
                goToNext();
            } else if (isRightSwipe) {
                goToPrevious();
            }
        }
    };

    return (
        <>
            <div className={`product-image-gallery ${className}`}>
                {/* Main Image Display */}
                <div className="relative">
                    <div
                        ref={mainImageRef}
                        className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-zoom-in group"
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleMouseLeave}
                        onClick={toggleZoom}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        <Image
                            src={currentImage.url}
                            alt={currentImage.alt || `${productName} image ${selectedImageIndex + 1}`}
                            fill
                            className={`object-cover transition-transform duration-300 ${isZoomed ? 'scale-150' : 'scale-100'
                                }`}
                            style={
                                isZoomed
                                    ? {
                                        transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                                    }
                                    : {}
                            }
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            priority={selectedImageIndex === 0}
                        />

                        {/* Zoom Overlay */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200" />

                        {/* Zoom Icon */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <div className="bg-white bg-opacity-90 rounded-full p-2">
                                {isZoomed ? (
                                    <ZoomOut className="w-4 h-4 text-gray-700" />
                                ) : (
                                    <ZoomIn className="w-4 h-4 text-gray-700" />
                                )}
                            </div>
                        </div>

                        {/* Navigation Arrows for Mobile */}
                        {galleryImages.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        goToPrevious();
                                    }}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-md transition-all duration-200 md:opacity-0 md:group-hover:opacity-100"
                                    aria-label="Previous image"
                                >
                                    <ChevronLeft className="w-4 h-4 text-gray-700" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        goToNext();
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-md transition-all duration-200 md:opacity-0 md:group-hover:opacity-100"
                                    aria-label="Next image"
                                >
                                    <ChevronRight className="w-4 h-4 text-gray-700" />
                                </button>
                            </>
                        )}

                        {/* Fullscreen Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                openFullscreen();
                            }}
                            className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-md"
                            aria-label="View fullscreen"
                        >
                            <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                        </button>
                    </div>

                    {/* Image Counter */}
                    {galleryImages.length > 1 && (
                        <div className="absolute bottom-4 left-4 bg-black bg-opacity-60 text-white px-3 py-1 rounded-full text-sm">
                            {selectedImageIndex + 1} / {galleryImages.length}
                        </div>
                    )}
                </div>

                {/* Thumbnail Navigation */}
                {galleryImages.length > 1 && (
                    <div className="mt-4">
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {galleryImages.map((image, index) => (
                                <button
                                    key={index}
                                    onClick={() => {
                                        setSelectedImageIndex(index);
                                        setIsZoomed(false);
                                    }}
                                    className={`flex-shrink-0 relative w-16 h-16 rounded-md overflow-hidden border-2 transition-all duration-200 ${index === selectedImageIndex
                                            ? 'border-blue-500 ring-2 ring-blue-200'
                                            : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    aria-label={`View image ${index + 1}`}
                                >
                                    <Image
                                        src={image.url}
                                        alt={image.alt || `${productName} thumbnail ${index + 1}`}
                                        fill
                                        className="object-cover"
                                        sizes="64px"
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Fullscreen Modal */}
            {isFullscreen && (
                <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center">
                    <div className="relative w-full h-full flex items-center justify-center p-4">
                        {/* Close Button */}
                        <button
                            onClick={closeFullscreen}
                            className="absolute top-4 right-4 z-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-2 text-white transition-all duration-200"
                            aria-label="Close fullscreen"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        {/* Navigation Buttons */}
                        {galleryImages.length > 1 && (
                            <>
                                <button
                                    onClick={goToPrevious}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-3 text-white transition-all duration-200"
                                    aria-label="Previous image"
                                >
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <button
                                    onClick={goToNext}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-3 text-white transition-all duration-200"
                                    aria-label="Next image"
                                >
                                    <ChevronRight className="w-6 h-6" />
                                </button>
                            </>
                        )}

                        {/* Fullscreen Image */}
                        <div className="relative max-w-4xl max-h-full">
                            <Image
                                src={currentImage.url}
                                alt={currentImage.alt || `${productName} fullscreen image`}
                                width={800}
                                height={800}
                                className="max-w-full max-h-full object-contain"
                                priority
                            />
                        </div>

                        {/* Image Counter */}
                        {galleryImages.length > 1 && (
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black bg-opacity-60 text-white px-4 py-2 rounded-full">
                                {selectedImageIndex + 1} / {galleryImages.length}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}